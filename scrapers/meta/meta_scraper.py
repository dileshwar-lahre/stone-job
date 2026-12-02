import asyncio
import json
import os
import re
import requests
from urllib.parse import quote
from playwright.async_api import async_playwright

# Next.js API Endpoint
META_API_ENDPOINT = "http://localhost:3000/api/leads"
STATE_FILE = os.path.join(os.path.dirname(__file__), "meta_state.json")
PHONE_REGEX = r'(?:(?:\+91|91|0)[\-\s]?)?([6789]\d{9})\b'

CITIES = ["Bilaspur", "Raipur", "Durg", "raipur", "bilaspur"]
CATEGORIES = ["Real Estate", "Interior Designer", "Jewellery", "Car Showroom", "Education"]

def load_state():
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return {"city_index": 0, "cat_index": 0, "seen_phones": []}

def save_state(state):
    with open(STATE_FILE, "w") as f:
        json.dump(state, f, indent=2)

def push_to_db(lead_obj):
    try:
        res = requests.post(META_API_ENDPOINT, json=lead_obj, timeout=5)
        return res.status_code in [200, 201]
    except Exception:
        return False

def is_valid_phone(phone):
    if not phone or len(phone) != 10:
        return False
    if len(set(phone)) <= 3 or phone.startswith("99999"):
        return False
    return True

async def run_meta_scraper(target_count=50):
    state = load_state()
    city_idx = state.get("city_index", 0)
    cat_idx = state.get("cat_index", 0)
    seen_phones = set(state.get("seen_phones", []))

    saved_leads_count = 0

    print("==========================================================")
    print("🚀 [STONENOX] META ADS LIBRARY HIGH-INTENT MINER ACTIVE")
    print(f"🎯 TARGET: {target_count} FRESH UNIQUE ACTIVE ADVERTISERS")
    print("==========================================================")

    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=True,
            args=["--disable-blink-features=AutomationControlled"]
        )
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            viewport={"width": 1400, "height": 900}
        )
        page = await context.new_page()

        while saved_leads_count < target_count:
            if city_idx >= len(CITIES):
                city_idx = 0

            current_city = CITIES[city_idx]
            current_cat = CATEGORIES[cat_idx]

            search_query = f"{current_cat} {current_city}"
            print(f"\n🔍 Searching Meta Ads Library for: '{search_query}'...")

            meta_url = f"https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=IN&q={quote(search_query)}"

            try:
                await page.goto(meta_url, wait_until="domcontentloaded", timeout=35000)
                await page.wait_for_timeout(3000)

                # Smooth Scroll to trigger dynamic ads loading
                for _ in range(4):
                    await page.mouse.wheel(0, 1500)
                    await page.wait_for_timeout(1000)

                # Extract Ad Cards
                cards = await page.query_selector_all('div._7jvw, div.x1n2onr6')
                print(f"  📌 Detected Ad Cards: {len(cards)}")

                for card in cards:
                    if saved_leads_count >= target_count:
                        break

                    try:
                        # Business / Page Name
                        page_el = await card.query_selector('span.x8t9gf0, a.xt0psk2, span._7jvv')
                        b_name = ""
                        if page_el:
                            b_name = (await page_el.inner_text()).strip()

                        if not b_name or len(b_name) < 2:
                            continue

                        # Extract Contact Phone from Ad Copy / Body
                        card_text = await card.inner_text()
                        phones = re.findall(PHONE_REGEX, card_text)

                        for ph in phones:
                            clean_ph = re.sub(r'\D', '', ph)[-10:]

                            if is_valid_phone(clean_ph) and clean_ph not in seen_phones:
                                seen_phones.add(clean_ph)

                                lead_obj = {
                                    "businessName": f"{b_name} (Meta Ads)",
                                    "ownerName": b_name,
                                    "phone": clean_ph,
                                    "city": current_city,
                                    "state": "Chhattisgarh",
                                    "category": current_cat,
                                    "country": "India",
                                    "source": "META_ADS",
                                    "status": "New"
                                }

                                push_to_db(lead_obj)
                                saved_leads_count += 1

                                print(f"  ✅ [META LEAD #{saved_leads_count}/{target_count}] Saved: {b_name[:30]} | +91 {clean_ph}")
                                break

                    except Exception:
                        pass

            except Exception as e:
                print(f"  ⚠️ Meta search notice: {e}")

            cat_idx += 1
            if cat_idx >= len(CATEGORIES):
                cat_idx = 0
                city_idx += 1

        await browser.close()

    # Save State
    state["city_index"] = city_idx
    state["cat_index"] = cat_idx
    state["seen_phones"] = list(seen_phones)
    save_state(state)

    print("\n==========================================================")
    print(f"🎉 META ADS SCRAPER COMPLETE! Saved {saved_leads_count} Unique Leads!")
    print("==========================================================")

if __name__ == "__main__":
    try:
        asyncio.run(run_meta_scraper(50))
    except KeyboardInterrupt:
        print("\n🛑 Execution paused.")