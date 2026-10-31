# Architecture rules

- Mount lower-homepage sections through DeferredSection near the viewport, preserving section IDs and navigation reveal events; this avoids downloading and querying every section at first paint.
- Keep all personal query caches scoped by user ID and invalidate only relevant caches; never share enrolled content or signed media URLs in public caches.
- Persist native-video progress on a throttled interval plus pause, hidden-tab and close events; embedded Drive/YouTube players cannot expose progress through native-video events.
- Use additive query-aligned database indexes without weakening existing access policies; frontend optimization alone is not evidence of concurrent-user capacity.
- The homepage is chosen by hostname via src/lib/site-mode.ts: the original course site stays on its legacy domains, every other host gets the personal site; keeps the two brands separate from one codebase.
