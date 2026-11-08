# Performance optimization

- [x] Add secure admin gateway key entry and on/off settings; verified signed-in save/readback, missing-key rejection, private storage grants and phone layout. Live payment testing still requires provider keys.

- [ ] Update UPI authentication to the official single Zap Key contract, backend secrets, documented modes, and verified callbacks.
- [ ] Activate and verify automatic course payments — blocked on OxaPay Merchant API Key, confirmed official UPI API contract, and publishing.
- [x] Replace manual checkout with verified UPI/crypto payment wiring and update course-site domain links.
- [x] Remove payment provider names from visible checkout and admin labels; verified signed-in checkout and admin Payments page.

- [x] Convert the course website to a light theme with subtle glass surfaces, preserving the disconnected portfolio.

- [x] Restore this project's existing course homepage in place of the personal portfolio without changing the disconnected Vercel site or course data.

- [x] Measure homepage loading and inspect high-traffic query patterns.
- [x] Reduce unnecessary downloads, repeated reads and playback writes without changing access rules.
- [x] Run targeted request regression checks and verify authenticated homepage/dashboard flows; mobile overflow resolved.
- [x] Document remaining capacity and live-class limits in PERFORMANCE.md; no untested traffic claim.
- [ ] Restore unavailable Drive lesson playback — blocked on the owner's accessible replacement file/link or sharing repair.
- [ ] Certify large concurrent traffic capacity — blocked on an agreed concurrency target, isolated load-test environment and provisioned service quotas.