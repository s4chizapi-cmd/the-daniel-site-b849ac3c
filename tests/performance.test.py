"""Run: python3 tests/performance.test.py (against the supervised preview)."""
import asyncio
import json
import os
import unittest
from playwright.async_api import async_playwright


class PerformanceRegression(unittest.TestCase):
    def test_deferred_reads_and_fresh_enrollment_refresh(self):
        asyncio.run(self.check_requests())

    async def check_requests(self):
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(viewport={"width": 1280, "height": 1800})
            page = await context.new_page()
            requests = []
            page.on("request", lambda r: requests.append(r.url))
            await page.goto("http://localhost:8080", wait_until="networkidle")
            self.assertTrue(any("/rest/v1/courses" in url for url in requests))
            self.assertFalse(any("/rest/v1/youtube_videos" in url for url in requests))
            await page.locator("#videos").first.scroll_into_view_if_needed()
            await page.wait_for_function("performance.getEntriesByType('resource').some(r => r.name.includes('/rest/v1/youtube_videos'))")
            self.assertTrue(any("/rest/v1/youtube_videos" in url for url in requests))

            if os.environ.get("LOVABLE_BROWSER_AUTH_STATUS") == "injected":
                key = os.environ["LOVABLE_BROWSER_SUPABASE_STORAGE_KEY"]
                session = os.environ["LOVABLE_BROWSER_SUPABASE_SESSION_JSON"]
                cookies = json.loads(os.environ.get("LOVABLE_BROWSER_SUPABASE_COOKIES_JSON") or "[]")
                if cookies:
                    await context.add_cookies([{**c, "url": "http://localhost:8080"} for c in cookies])
                await page.evaluate("([k,v]) => localStorage.setItem(k,v)", [key, session])
                await page.goto("http://localhost:8080", wait_until="networkidle")
                await page.wait_for_function("performance.getEntriesByType('resource').some(r => r.name.includes('/rest/v1/enrollments'))")
                baseline = sum("/rest/v1/enrollments" in url for url in requests)
                self.assertGreater(baseline, 0)
                await page.evaluate("""() => { for (let i=0;i<10;i++) {
                    window.dispatchEvent(new Event('focus'));
                    document.dispatchEvent(new Event('visibilitychange'));
                    window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:false}));
                }}""")
                await page.wait_for_timeout(1000)
                self.assertEqual(sum("/rest/v1/enrollments" in url for url in requests), baseline)
            await browser.close()


if __name__ == "__main__":
    unittest.main()