# System health and Byte diagnostics

Diagnostics extend `data/commands.ts` and the existing Terminal. Byte remains a floating companion; no additional dashboard, terminal engine, monitoring service, or analytics sink is introduced.

## Commands

| Command | Observations |
| --- | --- |
| `status`, `health` | Health API, last observed generation state, fallback, current buffer, public deployment metadata, health request round-trip |
| `status --simple` | Plain-language summary with explicit unknown states and fallback availability |
| `byte status` | Current locale/context, configured model, observed runtime, tab refill history, warm-process inference counters |
| `byte doctor` | The same observations plus context registration and diagnostic endpoint checks |
| `system doctor` | Navigation metadata, command IDs, Terminal execution, locale, Byte context, fallback, endpoint responses |
| `vercel usage` | Available official billing consumption records; otherwise an unavailable message |

`help status`, `help byte`, `help system`, and `help vercel` read the same registry. Completions include `sta`, `byte`, `system`, `vercel`, and `status --simple`. New output and help descriptions are localized in all eight existing locales. Clicking the compact Byte indicator in the bottom bar opens the existing Terminal and prefills `status`; Enter executes it.

## Measurement boundaries

- `GET /api/health` confirms that the health function responds. It reports a sanitized environment category, optional seven-character commit ID, and its check timestamp. This is not a test of every portfolio route or external API.
- `GET /api/byte?health=1` inspects an existing Rust warm process. It does not load model sessions, generate text, or touch prompts. A fresh process reports `uninitialized` / `unobserved`. Counters may reset or differ between instances; they are not account-wide telemetry.
- Tab refill observations record attempts, successful refills, failures, and request round-trip time. They do not contain prompts, personal data, API keys, or arbitrary visitor text. Refill latency is separate from server generation elapsed time.
- The status-bar indicator reads those existing tab observations. It performs no health polling and does not claim readiness before an accepted response has been observed.
- Terminal health requests share a sixty-second client cache and in-flight request. Failed checks are cached too. There are no automatic retries. These commands use GET diagnostics only, never the generation POST endpoint.
- Diagnostics are deterministic. No uptime percentage, spare-compute claim, or successful output-validation claim is inferred from a responding endpoint.

## Vercel usage source and optional setup

Reviewed on 2026-11-29:

- [Official API announcement](https://vercel.com/changelog/access-billing-usage-cost-data-api)
- [Current official OpenAPI schema](https://openapi.vercel.sh), `GET /v1/billing/charges`, operation `listBillingCharges`
- [Current CLI documentation](https://vercel.com/docs/cli/usage), now named `vercel billing usage`
- [Hobby plan](https://vercel.com/docs/plans/hobby)

The API describes FOCUS 1.3 JSONL billing records with consumed quantities, units, charge periods, and team scope. It does not provide a verified complete Hobby quota denominator or guarantee that no returned rows means no usage. Access requires a permitted team role and a server-side token. No authenticated Hobby response was available during implementation, so this feature does not claim live headroom.

Usage retrieval is optional and disabled unless the owner explicitly configures all of these **server-only** variables:

```text
VERCEL_USAGE_ENABLED=true
VERCEL_API_TOKEN=<token with permitted read access to the owner's Hobby team>
VERCEL_TEAM_ID=<that team>
VERCEL_USAGE_CACHE_SECONDS=900
```

No credentials are included or configured by this change. Do not use `NEXT_PUBLIC_` names for secrets. Verify free-plan access without upgrading the account before enabling the optional reader. It only performs a fixed-origin GET; it never purchases resources or changes a plan. The portfolio and all local diagnostics work without these variables.

The warm-process cache is configurable from 600 to 900 seconds, with 900 seconds as the default. It coalesces concurrent requests, caches unavailable results, and retains a previous verified snapshot after upstream failure. Separate cold instances can each fetch a snapshot; this is not a shared database or distributed cache. The client recomputes displayed age from retrieval time. Billing records can already be delayed when fetched; their requested UTC period is shown separately.

Only recognized Active CPU, Provisioned Memory, Function Invocations, Fast Data Transfer, and Fast Origin Transfer usage rows with understood units are aggregated. Unknown units or services are omitted. Malformed, empty, denied, timed-out, or oversized responses produce unavailable results. A zero is shown only when an actual verified usage row contains zero. Quota headroom remains unavailable even if consumption rows are present. Central thresholds are defined for future verified percentage data: below 60% healthy, 60% watch, 80% high, above 95% near limit. They are not applied to unverified billing totals.

The public response includes only allowlisted product labels, consumption, units, period, and freshness. Raw records, costs, project identifiers, account identifiers, headers, secrets, and upstream errors are discarded. Reads time out after five seconds, do not follow redirects, and are capped at one MiB. No token is passed to client code or Terminal.

## Byte behaviour

Normal proactive dialogue follows a directional ten-turn sequence: seven contextual turns, two feature-discovery turns, and one help turn. If a discovery message is no longer relevant, a contextual observation takes its place. Route messages, avatar clicks, and idle observations stay with the current section. Clicks and idle observations do not replenish the inference buffer.

Session-only discovery memory tracks allowlisted feature names: Terminal opening/completion, command palette, language/theme changes, evidence, source control, and Settings. Previously used features stop receiving basic discovery tips. Repeated interaction reactions have a one-minute cooldown. A supported fallback diagnostic reaction is limited to once per ten minutes; no resource-pressure or headroom message is invented.

Education, project, evidence, engineering-history, home, and publication observations have updated localized copy. Byte dictionaries now use the shared double-brace interpolation syntax, so project/section values resolve. Language changes continue through `LanguageContext`; generated replies remain English-only, with reviewed localized replies for the other locales.

On a fresh tab, Byte introduces himself once using localized text and includes the first page's purpose. Later committed route or locale changes replace the visible bubble with a localized page-specific explanation. The route transition invalidates old contextual work; inference results are checked against route, project context, event, locale, and request generation before entering the session buffer. Automatic page-entry messages stay local and do not call inference.

## Verification

```powershell
npm run test:health
npm run test:byte-budget
npm run validate:byte
npm run validate:commands
npm run validate:i18n
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

Rust: `cargo test --locked --all-targets`, `cargo fmt --check`, and `cargo build --locked --release --bin byte` on Linux. Tests cover a diagnostic probe without model initialization, alongside the existing request-validation, origin, rate-limit, and warm-cache tests. The baseline model's previously observed generation-quality failure remains a known limitation; diagnostic availability does not resolve it.

The Node checks exercise the real registry, adapters, validators, cache expiry, stale snapshots, missing credentials, denied/malformed upstream responses, unavailable health, localized output, autocomplete, discovery suppression, dialogue distribution, and sanitized payloads without real credentials. Public payloads are checked against fake secret values; production client chunks are checked for the server-only token name and upstream URL.

The ordinary Next.js local server does not serve the Rust function. Its Byte probe correctly reports unavailable while local fallback and the Next.js health endpoint continue to work. Rust endpoint behaviour is tested directly through its actual request handler. Hosted verification is pending because this change is intentionally not pushed.

## Cost audit

Required recurring cost: **$0 / ₹0** on the existing owner-confirmed Hobby plan. Paid APIs, monitoring, Vercel features, databases, and telemetry services added: **NONE**. No new package or external SDK is required. There is no browser-side ML workload.

Health functions consume the existing free allowance only when diagnostics are requested. If remote checks or generation are unavailable, Terminal reports that state and Byte retains cached/bundled replies. A platform-wide Hobby pause can also stop serving the portfolio; application fallback cannot override it. Nothing here enables paid overages. A later owner-initiated change to a paid plan could make the same traffic billable.
