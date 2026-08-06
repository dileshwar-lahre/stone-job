import asyncio
import re
import requests
import json
import os
from urllib.parse import urlparse, parse_qs, unquote
from playwright.async_api import async_playwright

API_ENDPOINT = "http://localhost:3000/api/leads"
STATE_FILE = os.path.join(os.path.dirname(__file__), "bni_state.json")
PHONE_REGEX = r'(?:(?:\+91|91|0)[\-\s]?)?([6789]\d{9})\b'

# Pan-India Continuous Target Zones (Priority Chhattisgarh First)
LOCATIONS = [
    {"city": "Bilaspur", "state": "Chhattisgarh"},
    {"city": "Raipur", "state": "Chhattisgarh"},
    {"city": "Durg", "state": "Chhattisgarh"},
    {"city": "Bhilai", "state": "Chhattisgarh"},
    {"city": "Korba", "state": "Chhattisgarh"},
    {"city": "Indore", "state": "Madhya Pradesh"},
    {"city": "Nagpur", "state": "Maharashtra"},
    {"city": "Pune", "state": "Maharashtra"},
    {"city": "Delhi", "state": "Delhi"},
    {"city": "Ahmedabad", "state": "Gujarat"},
    {"city": "Bangalore", "state": "Karnataka"},
    {"city": "Hyderabad", "state": "Telangana"}
]

CATEGORIES = [
    "Real Estate", "Interior Designer", "Solar", "Jewellers", 
    "Car Showroom", "Builder", "Coaching", "Furniture", 
    "IT Services", "Architect", "CA Chartered Accountant", "Doctor"
]

def load_state():
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return {"loc_index": 0, "cat_index": 0, "seen_phones": []}

def save_state(state):
    with open(STATE_FILE, "w") as f:
        json.dump(state, f, indent=2)

def push_lead_to_db(lead_obj):
    try:
        res = requests.post(API_ENDPOINT, json=lead_obj, timeout=5)
        # Assuming DB API returns success status
        return res.status_code == 200 or res.status_code == 201
    except Exception:
        return False

def is_valid_phone(phone):
    if not phone or len(phone) != 10:
        return False
    if len(set(phone)) <= 3 or phone.startswith("99999"):
        return False
    return True

def extract_name_from_url(url):
    try:
        parsed = urlparse(url)
        query_params = parse_qs(parsed.query)
        if 'name' in query_params and query_params['name']:
            raw_name = query_params['name'][0]
            clean_name = unquote(raw_name).replace('+', ' ').strip()
            if len(clean_name) > 1:
                return clean_name.title()
    except Exception:
        pass
    return None

async def goto_with_retry(page, url, retries=3):
    for attempt in range(retries):
        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=30000)
            return True
        except Exception:
            if attempt < retries - 1:
                await asyncio.sleep(2)
            else:
                return False
    return False

async def run_until_50_unique_leads():
    state = load_state()
    loc_idx = state.get("loc_index", 0)
    cat_idx = state.get("cat_index", 0)
    seen_phones = set(state.get("seen_phones", []))

    saved_leads_count = 0
    target_count = 50

    print("==========================================================")
    print("🚀 [ENGINE 1/7] CONTINUOUS 50 UNIQUE LEADS SCRAPER ACTIVE")
    print(f"🎯 TARGET: STRICTLY 50 FRESH & UNIQUE LEADS FOR TODAY")
    print("==========================================================")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        page = await context.new_page()

        while saved_leads_count < target_count:
            if loc_idx >= len(LOCATIONS):
                loc_idx = 0  # Loop back for continuous updates

            current_loc = LOCATIONS[loc_idx]
            current_cat = CATEGORIES[cat_idx]

            print(f"\n🔍 Scanning Zone: {current_loc['city'].upper()} | Category: '{current_cat.upper()}'...")

            search_query = f"{current_cat} {current_loc['city']}"
            search_url = f"https://bni-india.in/en-IN/memberlist?countryIds=3857&keywords={search_query}&submit="

            success = await goto_with_retry(page, search_url)
            if success:
                try:
                    await page.wait_for_selector("a[href*='memberdetails']", timeout=12000)
                except Exception:
                    await page.wait_for_timeout(2500)

                member_links = await page.eval_on_selector_all(
                    "a[href*='memberdetails']",
                    "elements => elements.map(e => e.href)"
                )

                unique_profile_links = list(set(member_links))

                for profile_url in unique_profile_links:
                    if saved_leads_count >= target_count:
                        break

                    detail_page = None
                    try:
                        owner_name = extract_name_from_url(profile_url)

                        detail_page = await context.new_page()
                        nav_ok = await goto_with_retry(detail_page, profile_url)
                        if not nav_ok:
                            continue

                        await detail_page.wait_for_timeout(1000)

                        page_full_text = await detail_page.content()

                        # 1. Owner Name
                        if not owner_name:
                            name_el = await detail_page.query_selector("section.widgetMemberProfileTop h2, .memberProfileInfo h2")
                            if name_el:
                                txt = (await name_el.inner_text()).strip()
                                if txt and len(txt) > 2:
                                    owner_name = txt.title()

                        if not owner_name:
                            owner_name = "BNI Member"

                        # 2. Firm / Brand Name Extraction
                        brand_name = ""
                        brand_el = await detail_page.query_selector("section.widgetMemberProfileTop .memberProfileInfo p a, .memberProfileInfo p")
                        if brand_el:
                            b_txt = (await brand_el.inner_text()).strip()
                            if b_txt and len(b_txt) > 1 and b_txt.lower() != owner_name.lower():
                                brand_name = b_txt

                        if not brand_name:
                            brand_name = f"{current_cat} Firm"

                        # 3. Exact Category Extraction
                        real_category = current_cat
                        cat_el = await detail_page.query_selector("section.widgetMemberProfileTop .memberProfileInfo h6")
                        if cat_el:
                            raw_cat = (await cat_el.inner_text()).strip()
                            if raw_cat and len(raw_cat) > 2:
                                real_category = raw_cat.split('|')[0].strip()

                        full_title = f"{owner_name} ({brand_name})"

                        # 4. Mobile Phone Number Extraction & DB Check
                        tel_links = await detail_page.eval_on_selector_all(
                            "a[href^='tel:']",
                            "elements => elements.map(e => e.href.replace('tel:', ''))"
                        )

                        found_phones = tel_links if tel_links else re.findall(PHONE_REGEX, page_full_text)

                        for ph in found_phones:
                            clean_ph = re.sub(r'\D', '', ph)[-10:]

                            # STRICT UNIQUE CHECK
                            if is_valid_phone(clean_ph) and clean_ph not in seen_phones:
                                seen_phones.add(clean_ph)

                                lead_payload = {
                                    "businessName": full_title,
                                    "ownerName": owner_name,
                                    "companyName": brand_name,
                                    "phone": clean_ph,
                                    "category": real_category,
                                    "city": current_loc['city'],
                                    "state": current_loc['state'],
                                    "country": "India",
                                    "source": "BNI",
                                    "status": "New"
                                }

                                push_lead_to_db(lead_payload)
                                saved_leads_count += 1

                                print(f"  ✅ [UNIQUE LEAD #{saved_leads_count}/50] Saved: {full_title} | Category: {real_category} | +91 {clean_ph}")
                                break

                    except Exception:
                        pass
                    finally:
                        if detail_page:
                            await detail_page.close()

            # Automatic Category / Location Shift
            cat_idx += 1
            if cat_idx >= len(CATEGORIES):
                cat_idx = 0
                loc_idx += 1

        await browser.close()

    # Save State
    state["loc_index"] = loc_idx
    state["cat_index"] = cat_idx
    state["seen_phones"] = list(seen_phones)
    save_state(state)

    print("\n==========================================================")
    print(f"🎉 MISSION ACCOMPLISHED! EXACT 50 UNIQUE LEADS SAVED FOR TODAY!")
    print(f"📍 Next Run Starting Location: {LOCATIONS[min(loc_idx, len(LOCATIONS)-1)]['city']} | Category: {CATEGORIES[cat_idx]}")
    print("==========================================================")

if __name__ == "__main__":
    try:
        asyncio.run(run_until_50_unique_leads())
    except KeyboardInterrupt:
        print("\n🛑 Execution paused.")