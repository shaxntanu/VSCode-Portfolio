use std::collections::{HashMap, VecDeque};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use http::{Method, StatusCode, header};
use http_body_util::BodyExt;
use serde_json::json;
use vercel_runtime::{Error, Request, Response, ResponseBody, run, service_fn};

use byte_inference::{
    ByteEngine, ByteModelRequest, ByteModelResponse, generate_batch, validate_request,
};

const MAX_REQUEST_BYTES: usize = 4_096;
const MAX_BATCH_SIZE: usize = 3;
const PER_CLIENT_REQUESTS_PER_MINUTE: usize = 6;
const RATE_LIMIT_WINDOW: Duration = Duration::from_secs(60);
const PROCESS_RESPONSE_TTL: Duration = Duration::from_secs(60 * 20);

static ENGINE: OnceLock<Result<Mutex<ByteEngine>, String>> = OnceLock::new();
static RATE_LIMITS: OnceLock<Mutex<HashMap<String, VecDeque<Instant>>>> = OnceLock::new();
static PROCESS_RESPONSES: OnceLock<Mutex<HashMap<String, VecDeque<CachedResponse>>>> =
    OnceLock::new();
static INFERENCE_ATTEMPTS: AtomicU64 = AtomicU64::new(0);
static INFERENCE_FAILURES: AtomicU64 = AtomicU64::new(0);
static LAST_SUCCESS_MS: AtomicU64 = AtomicU64::new(0);
static LAST_FAILURE_MS: AtomicU64 = AtomicU64::new(0);
static LAST_GENERATION_MS: AtomicU64 = AtomicU64::new(0);

fn unix_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn public_diagnostics() -> serde_json::Value {
    // Inspect only. A health probe must never initialize the model.
    let runtime = match ENGINE.get() {
        None => "uninitialized",
        Some(Ok(_)) => "loaded",
        Some(Err(_)) => "unavailable",
    };
    let success = LAST_SUCCESS_MS.load(Ordering::Relaxed);
    let failure = LAST_FAILURE_MS.load(Ordering::Relaxed);
    json!({
        "scope": "warm-process", "checkedAtUnixMs": unix_ms(), "runtime": runtime,
        "state": if failure > 0 && failure >= success { "fallback" } else if success > 0 { "ready" } else { "unobserved" },
        "attempts": INFERENCE_ATTEMPTS.load(Ordering::Relaxed),
        "failures": INFERENCE_FAILURES.load(Ordering::Relaxed),
        "lastSuccessfulInferenceUnixMs": if success > 0 { Some(success) } else { None },
        "lastGenerationMs": if success > 0 || failure > 0 { Some(LAST_GENERATION_MS.load(Ordering::Relaxed)) } else { None },
    })
}

struct CachedResponse {
    text: String,
    created_at: Instant,
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

async fn handler(mut request: Request) -> Result<Response<ResponseBody>, Error> {
    if request.method() == Method::GET && request.uri().query() == Some("health=1") {
        return Ok(json_response(StatusCode::OK, public_diagnostics()));
    }
    if request.method() != Method::POST {
        return Ok(json_response(
            StatusCode::METHOD_NOT_ALLOWED,
            json!({ "error": "method not allowed" }),
        ));
    }
    if !is_same_origin_request(
        request
            .headers()
            .get(header::ORIGIN)
            .and_then(|value| value.to_str().ok()),
    ) {
        return Ok(json_response(
            StatusCode::FORBIDDEN,
            json!({ "error": "same-origin requests only" }),
        ));
    }
    if request
        .headers()
        .get(header::CONTENT_TYPE)
        .and_then(|value| value.to_str().ok())
        .is_none_or(|value| !value.to_ascii_lowercase().starts_with("application/json"))
    {
        return Ok(json_response(
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
            json!({ "error": "application/json required" }),
        ));
    }
    if request
        .headers()
        .get(header::CONTENT_LENGTH)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.parse::<usize>().ok())
        .is_some_and(|length| length > MAX_REQUEST_BYTES)
    {
        return Ok(json_response(
            StatusCode::PAYLOAD_TOO_LARGE,
            json!({ "error": "request is too large" }),
        ));
    }
    let client_key = client_key(&request);

    let body = match read_limited_body(&mut request, MAX_REQUEST_BYTES).await {
        Ok(body) => body,
        Err(status) => {
            return Ok(json_response(
                status,
                json!({ "error": "invalid request body" }),
            ));
        }
    };
    let request: ByteModelRequest = match serde_json::from_slice(&body) {
        Ok(request) => request,
        Err(_) => {
            return Ok(json_response(
                StatusCode::BAD_REQUEST,
                json!({ "error": "invalid request" }),
            ));
        }
    };
    if validate_request(&request).is_err() {
        return Ok(json_response(
            StatusCode::BAD_REQUEST,
            json!({ "error": "unsupported request context" }),
        ));
    }
    if request.count > MAX_BATCH_SIZE {
        return Ok(json_response(
            StatusCode::BAD_REQUEST,
            json!({ "error": "batch is too large" }),
        ));
    }
    if !within_rate_limit(&client_key) {
        return Ok(json_response(
            StatusCode::TOO_MANY_REQUESTS,
            json!({ "error": "request limit reached" }),
        ));
    }

    let key = process_cache_key(&request);
    let mut responses = take_cached_responses(&key, request.count);
    // A partial warm batch is useful too; do not spend compute topping it up.
    if responses.is_empty() {
        INFERENCE_ATTEMPTS.fetch_add(1, Ordering::Relaxed);
        let generation_started = Instant::now();
        let mut generation_request = request.clone();
        generation_request.count -= responses.len();
        let generated = tokio::task::spawn_blocking(move || {
            let engine = get_or_load_engine()?;
            let mut engine = engine.lock().map_err(|_| "model unavailable")?;
            Ok::<_, &'static str>(generate_batch(&mut engine, &generation_request))
        })
        .await;

        LAST_GENERATION_MS.store(
            generation_started.elapsed().as_millis() as u64,
            Ordering::Relaxed,
        );
        if matches!(&generated, Ok(Ok(values)) if !values.is_empty()) {
            LAST_SUCCESS_MS.store(unix_ms(), Ordering::Relaxed);
        } else {
            LAST_FAILURE_MS.store(unix_ms(), Ordering::Relaxed);
            INFERENCE_FAILURES.fetch_add(1, Ordering::Relaxed);
        }

        match generated {
            Ok(Ok(generated)) => {
                cache_responses(&key, generated);
                let remaining = request.count - responses.len();
                responses.extend(take_cached_responses(&key, remaining));
            }
            _ => {
                eprintln!("byte_inference_failed");
                if responses.is_empty() {
                    return Ok(json_response(
                        StatusCode::SERVICE_UNAVAILABLE,
                        json!({ "error": "generation unavailable" }),
                    ));
                }
            }
        }
    }

    if responses.is_empty() {
        return Ok(json_response(
            StatusCode::SERVICE_UNAVAILABLE,
            json!({ "error": "generation unavailable" }),
        ));
    }
    Ok(json_response(
        StatusCode::OK,
        json!(ByteModelResponse { responses }),
    ))
}

async fn read_limited_body(
    request: &mut Request,
    maximum_bytes: usize,
) -> Result<Vec<u8>, StatusCode> {
    let mut bytes = Vec::with_capacity(maximum_bytes.min(512));
    while let Some(frame) = request.body_mut().frame().await {
        let frame = frame.map_err(|_| StatusCode::BAD_REQUEST)?;
        if let Ok(data) = frame.into_data() {
            if bytes.len().saturating_add(data.len()) > maximum_bytes {
                return Err(StatusCode::PAYLOAD_TOO_LARGE);
            }
            bytes.extend_from_slice(&data);
        }
    }
    Ok(bytes)
}

fn is_same_origin_request(origin: Option<&str>) -> bool {
    let Some(origin) = origin else { return false };
    if matches!(
        origin,
        "https://shantanu-vsc-portfolio.vercel.app"
            | "http://localhost:3000"
            | "http://127.0.0.1:3000"
    ) {
        return true;
    }

    ["VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL"]
        .iter()
        .filter_map(|key| std::env::var(key).ok())
        .any(|host| origin == format!("https://{}", host.trim_end_matches('/')))
}

fn json_response(status: StatusCode, payload: serde_json::Value) -> Response<ResponseBody> {
    let body = serde_json::to_string(&payload)
        .unwrap_or_else(|_| "{\"error\":\"response unavailable\"}".to_owned());
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, "application/json; charset=utf-8")
        .header(header::CACHE_CONTROL, "no-store")
        .header("x-content-type-options", "nosniff")
        .body(ResponseBody::from(body))
        .expect("a static JSON response must be valid")
}

fn within_rate_limit(client_key: &str) -> bool {
    let limits = RATE_LIMITS.get_or_init(|| Mutex::new(HashMap::new()));
    let Ok(mut limits) = limits.lock() else {
        return false;
    };
    let now = Instant::now();
    if !limits.contains_key(client_key) && limits.len() >= 4_096 {
        limits.retain(|_, attempts| {
            attempts
                .back()
                .is_some_and(|created| now.duration_since(*created) <= RATE_LIMIT_WINDOW)
        });
        if limits.len() >= 4_096 {
            return false;
        }
    }
    let attempts = limits.entry(client_key.to_owned()).or_default();
    while attempts
        .front()
        .is_some_and(|created| now.duration_since(*created) > RATE_LIMIT_WINDOW)
    {
        attempts.pop_front();
    }
    if attempts.len() >= PER_CLIENT_REQUESTS_PER_MINUTE {
        return false;
    }
    attempts.push_back(now);
    true
}

fn client_key(request: &Request) -> String {
    request
        .headers()
        .get("x-forwarded-for")
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.split(',').next())
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .or_else(|| {
            request
                .headers()
                .get("x-real-ip")
                .and_then(|value| value.to_str().ok())
        })
        .unwrap_or("unknown")
        .to_owned()
}

fn process_cache_key(request: &ByteModelRequest) -> String {
    format!(
        "{}:{}:{}",
        request.locale,
        request.context_id,
        request.project_id.as_deref().unwrap_or("")
    )
}

fn take_cached_responses(key: &str, count: usize) -> Vec<String> {
    let cache = PROCESS_RESPONSES.get_or_init(|| Mutex::new(HashMap::new()));
    let Ok(mut cache) = cache.lock() else {
        return Vec::new();
    };
    let now = Instant::now();
    let Some(queue) = cache.get_mut(key) else {
        return Vec::new();
    };
    queue.retain(|response| now.duration_since(response.created_at) <= PROCESS_RESPONSE_TTL);
    let responses = queue
        .iter()
        .take(count)
        .map(|response| response.text.clone())
        .collect();
    if !queue.is_empty() {
        queue.rotate_left(count.min(queue.len()));
    }
    responses
}

fn cache_responses(key: &str, responses: impl IntoIterator<Item = String>) {
    let cache = PROCESS_RESPONSES.get_or_init(|| Mutex::new(HashMap::new()));
    let Ok(mut cache) = cache.lock() else { return };
    let now = Instant::now();
    let queue = cache.entry(key.to_owned()).or_default();
    queue.retain(|response| now.duration_since(response.created_at) <= PROCESS_RESPONSE_TTL);
    queue.extend(responses.into_iter().map(|text| CachedResponse {
        text,
        created_at: now,
    }));
    while queue.len() > 12 {
        queue.pop_front();
    }
}

fn get_or_load_engine() -> Result<&'static Mutex<ByteEngine>, &'static str> {
    match ENGINE.get_or_init(|| ByteEngine::load().map(Mutex::new)) {
        Ok(engine) => Ok(engine),
        Err(_) => Err("model unavailable"),
    }
}

#[cfg(test)]
mod tests {
    use super::{
        cache_responses, is_same_origin_request, take_cached_responses, within_rate_limit,
    };

    #[test]
    fn diagnostics_do_not_initialize_or_invoke_model() {
        let before = super::INFERENCE_ATTEMPTS.load(super::Ordering::Relaxed);
        let report = super::public_diagnostics();
        assert_eq!(report["runtime"], "uninitialized");
        assert_eq!(report["state"], "unobserved");
        assert!(super::ENGINE.get().is_none());
        assert_eq!(
            super::INFERENCE_ATTEMPTS.load(super::Ordering::Relaxed),
            before
        );
        assert!(report.get("environment").is_none());
    }

    #[test]
    fn warm_cache_reuses_responses_across_requests() {
        let key = "byte-cache-reuse-unit-test";
        cache_responses(
            key,
            [
                "First reviewed response.".to_owned(),
                "Second reviewed response.".to_owned(),
            ],
        );
        assert_eq!(take_cached_responses(key, 1), ["First reviewed response."]);
        assert_eq!(take_cached_responses(key, 1), ["Second reviewed response."]);
        assert_eq!(take_cached_responses(key, 3).len(), 2);
    }

    #[test]
    fn origin_allowlist_matches_only_expected_hosts() {
        assert!(is_same_origin_request(Some(
            "https://shantanu-vsc-portfolio.vercel.app"
        )));
        assert!(is_same_origin_request(Some("http://localhost:3000")));
        assert!(!is_same_origin_request(None));
        assert!(!is_same_origin_request(Some(
            "https://shantanu-vsc-portfolio.vercel.app.attacker.test"
        )));
        assert!(!is_same_origin_request(Some("https://attacker.test")));
    }

    #[test]
    fn per_client_request_limit_is_bounded() {
        let client = "byte-rate-limit-unit-test";
        for _ in 0..6 {
            assert!(within_rate_limit(client));
        }
        assert!(!within_rate_limit(client));
    }
}
