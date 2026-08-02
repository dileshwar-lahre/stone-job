import re
import asyncio
import json
import urllib.parse
from playwright.async_api import async_playwright

PHONE_REGEX = r'(?:(?:\+91|91|0)[\-\s]?)?([6789]\d{9})\b'

def is_valid_phone(phone):
    if not phone or len(phone) != 10:
        return False
    if len(set(phone)) <= 3 or phone.startswith("99999"):
        return False
    return True

async def extract_bni_leads(keywords=None, max_leads=20):
    if keywords is None:
        keywords = ["real estate", "interior", "builder"]

    extracted_leads = []
    seen_phones = set()

    print("\n🚀 [BNI DEEP SCRAPER] Launching Automated Card Parser...")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            viewport={"width": 1366, "height": 768}
        )
        page = await context.new_page()

        for kw in keywords:
            if len(extracted_leads) >= max_leads:
                break

            encoded_kw = urllib.parse.quote(kw)
            target_url = f"https://bni-india.in/en-IN/memberlist?countryIds=3857&keywords={encoded_kw}&submit="

            print(f"  👉 Opening BNI List for: '{kw}'...")

            try:
                await page.goto(target_url, wait_until="domcontentloaded", timeout=35000)
                await page.wait_for_timeout(3000)

                # Look for member links/cards or table rows
                member_links = await page.query_selector_all("a[href*='memberdetail'], tr, .member-card")

                if not member_links:
                    # Fallback: Scrape inner text after simulating full scroll
                    await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                    await page.wait_for_timeout(2000)

                # If detail links exist, click sequentially
                for idx, link in enumerate(member_links[:10]):
                    if len(extracted_leads) >= max_leads:
                        break
                    try:
                        await link.click()
                        await page.wait_for_timeout(1500)
                        
                        modal_content = await page.content()
                        phones = re.findall(PHONE_REGEX, modal_content)

                        for ph in phones:
                            if is_valid_phone(ph) and ph not in seen_phones:
                                seen_phones.add(ph)
                                extracted_leads.append({
                                    "businessName": f"BNI Member ({kw.title()})",
                                    "phone": ph,
                                    "source": "BNI_DIRECTORY",
                                    "keyword": kw
                                })
                                print(f"    ✅ Extracted Member Number: +91 {ph}")
                    except Exception:
                        pass

            except Exception as err:
                print(f"    ⚠️ Notice ({kw}): {err}")

        await browser.close()

    print(f"\n🎯 [BNI SCRAPER] Total Extracted: {len(extracted_leads)} leads.\n")
    return extracted_leads

if __name__ == "__main__":
    results = asyncio.run(extract_bni_leads(max_leads=15))
    print("--- RAW BNI EXTRACTED DATA ---")
    print(json.dumps(results, indent=2))