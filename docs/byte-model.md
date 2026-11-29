# Byte local model

## Purpose and boundary

Byte keeps its existing deterministic UI and curated dialogue. On a route change, it selects a translated response from the local response magazine and renders it synchronously. Only after that message is shown does the browser request replenishment from `/api/byte`. A failed request, malformed output, offline browser, unsupported locale, or unavailable model leaves the curated dialogue working.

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

1. The client immediately chooses a generated session response if one is buffered; otherwise it chooses one of three local, localized responses for the current route.
2. A background request uses a 4 KiB body limit and a strict JSON schema. The endpoint accepts only known route contexts and events, English model generation, project IDs found in the portfolio allowlist, and batches of at most three.
3. Rust builds a small prompt from fixed context metadata. Arbitrary visitor text is never sent to the model.
4. `ort` runs the INT8 encoder and merged decoder on CPU. Greedy decoding is capped at 48 tokens. Model and tokenizer initialize once per warm process behind `OnceLock`; a mutex serializes access to the ONNX sessions.
5. Server output validation checks length, one-sentence shape, URLs, markup, prompt leakage, repeated words, and lexical overlap with the selected route's verified facts. Low-quality candidates are discarded. A process-local response cache and a per-tab `sessionStorage` buffer avoid immediate repeated output.
6. The client accepts only valid, non-recent responses, stores no more than five generated responses per route and locale, and continues to use the local fallback when inference is unavailable.

The current model is enabled only for English generation. The model has not been quality-validated for the other seven portfolio locales, so Japanese, German, French, Korean, Chinese, Hindi, and Spanish use reviewed local responses without sending inference requests. LanguageContext remains the only source of the active locale.

Terminal parsing, command execution, command-palette matching, navigation, and settings changes remain deterministic application logic. The model cannot execute commands or modify portfolio state.

## Response coverage and Byte tips

Every static route in the navigation registry has a route message and receives three immediate response candidates: its route-specific response and two localized templates. Project and evidence routes use allowlisted project metadata. Locale-prefixed URLs are normalized before route lookup. `education.git` is registered at `/education`; route messages no longer wait behind the old 250 ms delay and repeated one-second focus/modal checks.

Feature tips are curated and localized. They cover Terminal `help` and Tab completion, the command palette, language and theme changes, Settings, Engineering History, Engineering Evidence, evidence-linked skills, and keyboard navigation.

Run `npm run validate:byte` to compare navigation metadata, route messages, dynamic route patterns, tip keys, shared fallback templates, and translation placeholders across all eight locales.

## Build and bundle size

The ONNX files are embedded in the Rust executable rather than relying on Next.js output tracing. This keeps them server-only and makes them part of the Rust function artifact. Vercel currently documents its Rust runtime as Beta and sets a 250 MB uncompressed limit on the standard Function path ([Rust runtime](https://vercel.com/docs/functions/runtimes/rust), [Function size limits](https://vercel.com/docs/functions/limitations)). A local release build provides a lower-bound package measurement, not proof of Vercel's final function bundle. The Vercel Preview was not run in this implementation because the local environment has no authenticated Vercel project configuration.

The model implementation uses `ort` `2.0.0-rc.15`, `tokenizers` `0.23.1`, and Vercel's `vercel_runtime` `2.4.1`. The Rust runtime is currently documented by Vercel as Beta. Runtime and full function-bundle measurements are recorded in the task report after local builds; do not infer hosted cold-start or warm-request latency from local results.

## Measurements and limitations

Local baseline measured on 2026-11-29 in Ubuntu 24.04.3 on x86-64 with Rust 1.100.1. Do not copy local timings to Vercel performance claims.

| Measurement | Result |
| --- | ---: |
| `cargo test --all-targets` | 8 passed, 0 failed |
| Model initialization | 766 ms |
| Encoder, two candidates | 9 ms and 11 ms |
| Decoder, two candidates | 558 ms and 227 ms |
| Grounded smoke responses | 1 accepted from 2 candidates |
| Linux release function binary | 126,202,312 bytes (120.4 MiB) |

The Linux release output contained one `byte` executable and no separate ONNX Runtime shared library; `ldd` showed only the system C/C++ runtime libraries. The measured executable is below the standard 250 MB function limit, but Vercel's final bundle size, layers, and deployment behavior remain unverified until a Preview build is available.

The smoke measurements above came from `cargo run --release --example byte-smoke`; the function binary was produced by `cargo build --release --bin byte`.

```sh
cargo test --all-targets
cargo run --release --example byte-smoke
cargo build --release --bin byte
```

The smoke example loads one engine, requests two English education responses, and reports the candidates that pass both response-shape and groundedness checks. Some candidates can be rejected; the client continues to show its reviewed local fallback. `byte_model_load_ms`, `byte_encoder_ms`, and `byte_decoder_ms` are written to stderr by the inference code. The release output directory contains the Rust function executable and any copied ONNX Runtime shared library; measure those files together when comparing to the function limit.

Limitations: FLAN-T5-small is not fine-tuned for Byte's personality, factual precision, or this portfolio. Local smoke inference produced both unusable and fact-grounded candidates; the quality gate rejects the former, and the reviewed dialogue remains the dependable path. Generated text is an optional variation layer, not authoritative project content. A dedicated Byte model and broader locale validation are future work; fine-tuning is outside this change.
