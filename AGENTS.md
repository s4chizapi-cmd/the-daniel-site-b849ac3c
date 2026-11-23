# Architecture rules

- Use the aggregate community_member_count RPC for total membership across chat and homepage; count confirmed, non-banned accounts with automatic community access, never recent senders or online sessions, and expose no account details.

- Preserve the allowlisted community destination in auth search parameters for login and signup, and honor it only after existing account/device checks; this returns shared-link visitors without introducing open redirects.

- Mount lower-homepage sections through DeferredSection near the viewport, preserving section IDs and navigation reveal events; this avoids downloading and querying every section at first paint.
- Keep all personal query caches scoped by user ID and invalidate only relevant caches; never share enrolled content or signed media URLs in public caches.
- Persist native-video progress on a throttled interval plus pause, hidden-tab and close events; embedded Drive/YouTube players cannot expose progress through native-video events.
- Use additive query-aligned database indexes without weakening existing access policies; frontend optimization alone is not evidence of concurrent-user capacity.
- This project always renders the existing course homepage, independent of hostname; the disconnected Vercel portfolio is maintained separately.
- Make tool plan tiles single full-area links and use verified external subscription destinations; do not simulate checkout with unrecognized homepage query parameters.
- Theme the course website through shared semantic tokens; keep video-player chrome on separate media tokens and limit backdrop filtering to navigation and overlays for performance.
- Keep course-materials downloads admin-authorized through storage policies and share images through existing signed URLs; the courses upload folder also accepts private PDFs, so it must never have blanket public read access.

- Course payments use authenticated provider-specific checkout and authoritative status verification; only the service-role atomic unlock RPC grants paid enrollments, with matching order, amount, currency and provider reference. Never trust redirect status or API-envelope success.
- Payment returns retry uncertain verification and reread persisted atomic unlocks after concurrent provider/webhook checks; transient errors and cache-refresh failures must never be presented as payment failure.
- Both gateways use provider-bound AES-GCM admin-managed credentials in a service-role-only table; UPI uses a single Zap Key, and a set ZAPUPI_ZAP_KEY backend secret overrides the admin-saved key because the owner manages it there. A set OXAPAY_MERCHANT_API_KEY backend secret likewise overrides the admin-saved crypto key; without backend secrets, explicit admin removal must suppress fallback so deleted keys cannot reactivate. Return only configured/enabled/mode flags. Disabled gateways continue verifying existing payments while credentials remain configured. Official UPI JSON APIs are at pay.zapupi.com; webhook payloads are only hints for authenticated order-status verification. Test/DUMMY payments never enroll, and mode selection validates the provider environment without inventing an undocumented API mode parameter.
