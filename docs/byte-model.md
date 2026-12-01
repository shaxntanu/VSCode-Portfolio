# Byte local model

## Purpose and boundary

Byte keeps its existing deterministic UI and curated dialogue. A fresh tab receives a local introduction after the interface appears; the introduction identifies Byte and includes the active page's purpose. The session marker prevents repeating the full introduction after navigation or refresh in that tab. Every committed route or locale change selects one of two localized, page-specific local messages synchronously. Route entry does not wait for or request model inference. A failed request, malformed output, offline browser, unsupported locale, or unavailable model leaves dialogue working.

The model is a server-side infrastructure baseline, not a custom-trained Byte model. Visitors cannot submit prompts. The client sends only a fixed context ID, event ID, locale, optional allowlisted project ID, and response count. Rust constructs the prompt from reviewed portfolio facts.

ONNX weights and tokenizer data are compiled into the Rust API binary with `include_bytes!`. They are not under `public`, imported by client code, or exposed through a static URL. The regular Git copies under `api/_byte_model/` are the build inputs and provenance record. The browser downloads zero model-weight bytes.

## Provenance and license

- Base model: [`google/flan-t5-small`](https://huggingface.co/google/flan-t5-small)
- ONNX export: [`onnx-community/flan-t5-small-ONNX`](https://huggingface.co/onnx-community/flan-t5-small-ONNX/tree/76988c16f73cadb2c2e13e2d7d85608944223105)
- Pinned revision: `76988c16f73cadb2c2e13e2d7d85608944223105`
- License: Apache-2.0; the license text is included in `api/_byte_model/LICENSE`.
- The portfolio application retains its root MIT license; these model assets have their own Apache-2.0 license.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `config.json` | 1,595 | `e7c42f0d9ebb5f6c42638661e4b55fa3a779ba08048d0de946d179ff2755f47b` |
| `decoder_model_merged_int8.onnx` | 59,223,656 | `a6904917c00588349f11ef2e3196788eb0f699f549889c295c90225f19977974` |
| `encoder_model_int8.onnx` | 35,720,521 | `691c4b521a2aad8ff0d1a94e578f507bbfb7b3d939b5b4d233c4a8043a2388dc` |
| `generation_config.json` | 142 | `f1736adb29548dbb11f50e66a60d91b9639dbd24a3ccf9defd5df068f80538ab` |
| `quantize_config.json` | 310 | `9b60b5877b9a1687b5cddbc06124a974cb7536af9dbf5295279bf73c3823170c` |
| `special_tokens_map.json` | 2,543 | `7a1985a994c41886db38c719d2a3d2f40606663cc19d7c5d6a85d349320e06d2` |
| `tokenizer.json` | 2,422,234 | `4d4b21a8cc7c0407dafd8ac6215269cd05c8e49a521c3580479b567879526160` |
| `tokenizer_config.json` | 20,830 | `26c1243c486c113e7017520b95ef2e82a7fc64d2b79f857759b4d51de0fb8b70` |

The eight model inputs total **97,391,831 bytes**. Each file is an ordinary Git object. `.onnx` files are not tracked with Git LFS.

## Inference path

1. Page-entry messages use the reviewed route text and a localized orientation variant. An explicit Byte explanation can use a generated session response if one is buffered; otherwise it uses the local response magazine.
2. A background request uses a 4 KiB body limit and a strict JSON schema. The endpoint accepts only known route contexts and events, English model generation, project IDs found in the portfolio allowlist, and batches of at most three.
3. Rust builds a small prompt from fixed context metadata. Arbitrary visitor text is never sent to the model.
4. `ort` runs the INT8 encoder and merged decoder on CPU. Greedy decoding is capped at 48 tokens. Model and tokenizer initialize once per warm process behind `OnceLock`; a mutex serializes access to the ONNX sessions.
5. Server output validation checks length, one-sentence shape, URLs, markup, prompt leakage, repeated words, and lexical overlap with the selected route's verified facts. Low-quality candidates are discarded. A process-local response cache and a per-tab `sessionStorage` buffer avoid immediate repeated output.
6. The client accepts only valid, non-recent responses, stores no more than five generated responses per route, project, event, locale, and route generation, and continues to use the local fallback when inference is unavailable.

Pending model refills are aborted when navigation starts and checked again against route path, model context, event, locale, route generation, and request generation before the response is cached. A late response cannot replace the visible message or enter a newer route's response buffer.

Refills are limited to three requests per browser tab session, at least five minutes apart. Failed or malformed requests reserve a fifteen-minute backoff. If session storage is unavailable, Byte uses bundled responses without requesting inference. Warm processes retain and rotate accepted responses across requests instead of consuming the cache on the first request. A partial cached batch is returned without running more inference. These are usage reductions, not an account-wide quota or billing control.

The current model is enabled only for English generation. The model has not been quality-validated for the other seven portfolio locales, so Japanese, German, French, Korean, Chinese, Hindi, and Spanish use reviewed local responses without sending inference requests. LanguageContext remains the only source of the active locale.

Terminal parsing, command execution, command-palette matching, navigation, and settings changes remain deterministic application logic. The model cannot execute commands or modify portfolio state.

## Response coverage and Byte tips

Every static route in the navigation registry has a page-purpose message and two deterministic local entry variants. Project and evidence routes use allowlisted project metadata and separate response buffers per project. Locale-prefixed URLs are normalized before route lookup. `education.git` is registered at `/education`. Direct loads, client navigation, and browser Back/Forward use the committed Next.js router state; query and hash changes do not create false page-entry messages.

Feature tips are curated and localized. They cover Terminal `help` and Tab completion, the command palette, language and theme changes, Settings, Engineering History, Engineering Evidence, evidence-linked skills, and keyboard navigation.

Run `npm run validate:byte` to compare navigation metadata, route messages, dynamic route patterns, tip keys, and translations across all eight locales. Run `npm run test:byte-routing` for session intro, locale and route message scopes, dynamic project separation, and late-response invalidation checks.

## Build and bundle size

The ONNX files are embedded in the Rust executable rather than relying on Next.js output tracing. This keeps them server-only and makes them part of the Rust function artifact. Vercel currently documents its Rust runtime as Beta and sets a 250 MB uncompressed limit on the standard Function path ([Rust runtime](https://vercel.com/docs/functions/runtimes/rust), [Function size limits](https://vercel.com/docs/functions/limitations)). A local release build provides a lower-bound package measurement, not proof of Vercel's final function bundle. The Vercel Preview was not run in this implementation because the local environment has no authenticated Vercel project configuration.

The model implementation uses `ort` `2.0.0-rc.15`, `tokenizers` `0.23.1`, and Vercel's `vercel_runtime` `2.4.1`. On Linux x86-64, `ort` uses API 23 and dynamic loading of Microsoft's CPU ONNX Runtime 1.23.2. The library is embedded in the executable, extracted once into a private temporary directory, and loaded without a runtime download. This avoids the newer glibc and libstdc++ symbols in the default Pyke static archive, which caused the Vercel link failure. Other development platforms retain the existing native runtime configuration.

`api/_byte_runtime/provenance.json` records the official PyPI wheel URL, archive checksum, and extracted file checksums. `scripts/prepare-byte-runtime.py` restores those files from the pinned wheel; it verifies SHA-256 before extraction. The runtime's MIT license and third-party notices are included. Python is a maintenance tool and is not required to serve Byte. `npm run validate:byte-model` verifies the native runtime as well as the unchanged model inputs.

## Measurements and limitations

Replacement runtime measured locally on 2026-11-29. Release builds used the `rust:1-bookworm` container; inference ran on Amazon Linux 2023 (glibc 2.34) with immediate symbol binding. These are local measurements, not hosted Vercel timings.

| Measurement | Result |
| --- | ---: |
| `cargo test --all-targets` | 9 passed, 0 failed |
| Model initialization | 955 ms |
| Encoder, two candidates | 15 ms and 7 ms |
| Decoder, two candidates | 490 ms and 227 ms |
| Grounded education smoke responses | 0 accepted from 2 candidates; quality check failed |
| Linux release function binary, including embedded runtime and weights | 124,406,712 bytes (118.6 MiB) |
| Extracted temporary runtime | 22,326,072 bytes |

The official runtime's imported glibc symbol versions go up to 2.27. The measured executable is below the standard 250 MB function limit; Vercel's final artifact is still unverified. The education smoke candidates were both rejected by the quality gate; inference executes, but this baseline model's output quality remains insufficient to call generation reliable. The smoke example intentionally exits unsuccessfully when no candidate is accepted. Keep that failure visible and use reviewed fallback replies; do not weaken the gate to accept hallucinations.

The smoke measurements above came from running the release `byte-smoke` example inside Amazon Linux 2023; the function binary was produced by `cargo build --release --bin byte`.

```sh
cargo test --all-targets
cargo run --release --example byte-smoke
cargo build --release --bin byte
node scripts/test-byte-budget.cjs
```

The smoke example loads one engine, requests two English education responses, and reports each candidate and whether it passes both response-shape and groundedness checks. Some candidates can be rejected; the client continues to show its reviewed local fallback. `byte_model_load_ms`, `byte_encoder_ms`, and `byte_decoder_ms` are written to stderr by the inference code. The release output directory contains the Rust function executable and any copied ONNX Runtime shared library; measure those files together when comparing to the function limit.

Limitations: FLAN-T5-small is not fine-tuned for Byte's personality, factual precision, or this portfolio. The latest local smoke inference produced no accepted candidates; the reviewed dialogue remains the dependable path. Generated text is an optional variation layer, not authoritative project content. A dedicated Byte model and broader locale validation are future work; fine-tuning is outside this change.

## COST AUDIT

- Plan used: existing free Vercel Hobby, confirmed by the owner on 2026-11-29. The account billing dashboard was not independently inspected. No plan or billing configuration was changed.
- Paid services added: NONE. Paid APIs added: NONE. Services requiring a billing account added: NONE.
- Inference provider: repository model executed by the Rust function on existing Vercel compute. Hosted inference remains enabled by default; no external AI provider, API key, database, or shared cache is required.
- Required recurring, AI API, database, and model-hosting charges on Hobby: $0. Visitor-side ML compute: none.
- Vercel states that Hobby usage is capped and cannot purchase additional usage ([pricing](https://vercel.com/pricing), [Hobby plan](https://vercel.com/docs/plans/hobby)). Inference errors, quota errors, timeouts, rejected outputs, and unavailable storage retain local replies. Platform-wide quota exhaustion may pause the entire hosted deployment; application fallback cannot override a platform pause.
- This code does not upgrade plans, enable overages, configure paid infrastructure, or purchase resources. A later move to Pro/Enterprise can make the same function traffic billable; repository code cannot enforce an account's plan. Keep the deployment on Hobby to preserve the zero-mandatory-cost boundary.
- Resource limitations: standard 250 MB function bundle, free shared compute quotas, English-only generation, and the model quality failure described above. No larger-function or paid tier was enabled to bypass a limit.
