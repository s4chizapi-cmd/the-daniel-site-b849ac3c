# Architecture rules

- Mount lower-homepage sections through DeferredSection near the viewport, preserving section IDs and navigation reveal events; this avoids downloading and querying every section at first paint.
- Keep all personal query caches scoped by user ID and invalidate only relevant caches; never share enrolled content or signed media URLs in public caches.
- Persist native-video progress on a throttled interval plus pause, hidden-tab and close events; embedded Drive/YouTube players cannot expose progress through native-video events.
- Use additive query-aligned database indexes without weakening existing access policies; frontend optimization alone is not evidence of concurrent-user capacity.
- This project always renders the existing course homepage, independent of hostname; the disconnected Vercel portfolio is maintained separately.
- Theme the course website through shared semantic tokens; keep video-player chrome on separate media tokens and limit backdrop filtering to navigation and overlays for performance.

- Course payments use authenticated provider-specific checkout and authoritative status verification; only the service-role atomic unlock RPC grants paid enrollments, with matching order, amount, currency and provider reference. Never trust redirect status or API-envelope success.
- Crypto admin-managed credentials use provider-bound AES-GCM in a service-role-only table; UPI uses only the Zap Key from backend environment secrets, with admin enable/mode settings stored separately. Return only configured/enabled/mode flags. Disabled gateways continue verifying existing payments. Official UPI JSON APIs are at pay.zapupi.com; webhook payloads are only hints for authenticated order-status verification. Test/DUMMY payments never enroll, and mode selection validates the provider environment without inventing an undocumented API mode parameter.
