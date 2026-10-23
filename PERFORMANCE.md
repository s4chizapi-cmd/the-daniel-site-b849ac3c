# Performance verification and capacity boundaries

## Implemented
- Viewport-triggered lower-homepage imports/read requests, with navigation reveal support.
- Removed forced enrollment invalidation on overlapping focus/visibility events. Query freshness still governs focus refresh; back/forward restoration still invalidates enrollments.
- Narrow dashboard enrollment/payment projections, user-scoped live/recorded cache keys, scoped lesson-progress reads and memoized grouping.
- Native video progress periodic saves reduced from 5 seconds to 30 seconds, with pause, close and hidden-tab flushes. Drive/YouTube embeds skip native resume reads and intervals.
- Added active course/date indexes for live classes and recordings, and user/date index for payment requests. No access policies changed.

## Verified in preview
- Homepage initial backend reads: three before, one after (course catalogue). Lower sections load when approached.
- Ten overlapping synthetic focus/visibility/pageshow bursts caused zero extra fresh enrollment reads.
- Restored the requesting user's session; enrolled dashboard and recorded lesson listing loaded without browser runtime errors.
- Video dialog opens/closes; the existing Drive file reports unavailable. Successful Drive playback is NOT verified and requires the owner to restore the file/sharing or provide a replacement.

## Not a capacity certification
No production stress test, compute resizing or deployment was performed. Development resource counts and timings are not production bundle metrics. A million total visits and a million simultaneous users are different workloads. Before claiming large concurrent capacity, agree a realistic concurrency target, test a separate environment, measure database CPU/connections/p95 latency/errors, and provision quota accordingly. Do not flood production, sign-in or third-party video services for testing.

Jitsi public-host meeting/embedding limits and Drive bandwidth/file-sharing limits are external to website code. Progress saving applies only to native video files, not cross-origin Drive/YouTube iframe playback. Keep personalized data and signed URLs out of public CDN caches.