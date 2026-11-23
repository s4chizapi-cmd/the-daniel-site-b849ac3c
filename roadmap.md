# Performance optimization

- [x] Show accurate total Community members alongside online presence and simplify member login/signup; signed-in phone/desktop chat shows 170 existing members plus the temporary test member and 1 online, homepage count agrees, both forms and password visibility checked, 5 tests pass. Not published.

- [x] Surface the Community Group Chat across the site: homepage section with live message/member counts, mobile and desktop nav item with icon, footer "Community Chat" link, and a dashboard top-bar link. Verified on phone: nav and section CTA both open /community, footer link points to /community, no page errors.

- [x] Repair tool checkout tap targets; tapping the tile edge opens the verified Boostly subscription sign-in on phone and desktop. Loading regression test passes.
- [x] Verify course recovery after Cloud resume — backend healthy; all three real course cards load on phone without runtime errors.

- [x] Fix successful-payment return showing failure: reproduced transient network failure showing Failed; reconciled concurrent webhook unlocks and added automatic retries. All 19 targeted tests pass; authenticated successful order recovers after network failure and opens dashboard with purchased course. Not published.

- [x] Add admin replacement/removal of UPI and Crypto keys with encrypted backend storage; 24 targeted tests pass, including replacement and removal suppressing environment fallback for both providers.
- [ ] Verify new key controls through authenticated admin save/readback — requesting user's preview session has no admin role and redirects to admin login; requires an authorized admin session. Real credentials were not changed.

- [x] Reproduced the reported signed-in UPI checkout failure: provider rejects order creation before returning a checkout link. Added credential-safe rejection diagnostics and actionable checkout errors.
- [x] UPI checkout now accepts payments; successful real orders confirmed in stored payment records. New-payment execution remains owner-controlled.

- [x] Add secure admin gateway key entry and on/off settings; verified signed-in save/readback, missing-key rejection, private storage grants and phone layout. Live payment testing still requires provider keys.

- [x] Update UPI to official single Zap Key JSON authentication, backend environment secrets, Test/Live environment guards, and authenticated status verification for callbacks; test payments never enroll.
- [ ] Verify UPI admin mode save/readback and real checkout — blocked by the browser remaining on existing admin access verification; provider-side test-mode selection is not documented, and real transactions require owner testing.
- [ ] Activate and verify automatic course payments — blocked on OxaPay Merchant API Key and owner-requested publishing/payment tests.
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