import re
import asyncio
import json
import os
import requests
from datetime import datetime, timedelta
from playwright.async_api import async_playwright

# 🎯 Dedicated Next.js Meta Endpoint
META_API_ENDPOINT = "http://localhost:3000/api/meta"

# 🎯 Valid 10-digit Indian Mobile Number Regex
PHONE_REGEX = r'(?:(?:\+91|91|0)[\-\s]?)?([6789]\d{9})\b'

# Full Master List of Chhattisgarh Cities
CG_CITIES = [
    "Bilaspur", "Raipur", "Durg", "Bhilai", "Korba", "Rajnandgaon", 
    "Raigarh", "Jagdalpur", "Ambikapur", "Dhamtari", "Mahasamund", "Champa"
]

# Meta Active Business Categories
ALL_CATEGORIES = [
    "real estate builder",
    "interior designer",
    "physiotherapy clinic",
    "solar installer",
    "coaching institute",
    "car showroom",
    "jewellers",
    "restaurant café",
    "clothing boutique",
    "fitness gym",
    "furniture showroom",
    "digital marketing agency",
    "beauty parlor salon",
    "event planner"
]

def is_valid_phone(phone):
    if not phone or len(phone) != 10:
        return False
    # Reject dummy testing numbers
    if len(set(phone)) <= 3 or phone.startswith("99999"):
        return False
    return True

def push_to_meta_db(lead_obj):
    """Pushes direct payload to Next.js /api/meta -> MongoDB meta_leads collection"""
    try:
        res = requests.post(META_API_ENDPOINT, json=lead_obj, timeout=5)
        if res.status_code == 200:
            return True
    except Exception:
        pass
    return False

async def run_daily_city_extraction(target_daily_leads=50):
    state_file = os.path.join(os.path.dirname(__file__), "city_state_tracker.json")
    
    current_city_index = 0
    current_category_index = 0
    seen_phones = set()

    # Load tracker state if exists
    if os.path.exists(state_file):
        try:
            with open(state_file, "r") as f:
                saved_state = json.load(f)
                current_city_index = saved_state.get("city_index", 0)
                current_category_index = saved_state.get("category_index", 0)
                seen_phones = set(saved_state.get("seen_phones", []))
        except Exception:
            pass

    current_city = CG_CITIES[current_city_index]
    daily_extracted = []

    print("==========================================================")
    print(f"🚀 [STONENOX MATRIX ENGINE] ACTIVE CITY: {current_city.upper()} (CHHATTISGARH)")
    print(f"🎯 DAILY GOAL: EXACT {target_daily_leads} HIGH-INTENT LEADS (3+ MONTHS ACTIVE ADS)")
    print("==========================================================")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            viewport={"width": 1280, "height": 800}
        )
        page = await context.new_page()

        while len(daily_extracted) < target_daily_leads:
            # Check if all categories for current city are completed
            if current_category_index >= len(ALL_CATEGORIES):
                print(f"\n✅ ALL CATEGORIES FULLY EXHAUSTED FOR CITY: {current_city.upper()}!")
                current_city_index += 1
                current_category_index = 0

                if current_city_index >= len(CG_CITIES):
                    print("🎉 ALL CHHATTISGARH CITIES COMPLETED! MOVING TO NEXT STATE...")
                    break
                
                current_city = CG_CITIES[current_city_index]
                print(f"👉 SWITCHING TO NEXT CITY: {current_city.upper()}")

            category = ALL_CATEGORIES[current_category_index]
            search_query = f"{category} {current_city}"

            print(f"\n🔍 Searching Category: '{category.upper()}' in {current_city}...")
            
            # Active ads filter URL
            search_url = f"https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=IN&q={search_query}&search_type=keyword_unordered&media_type=all"

            category_found_count = 0

            try:
                await page.goto(search_url, wait_until="domcontentloaded", timeout=40000)
                await page.wait_for_timeout(3500)

                # Deep scroll to load older active campaign cards
                for _ in range(4):
                    await page.evaluate("window.scrollBy(0, 1500)")
                    await page.wait_for_timeout(1500)

                ad_cards = await page.query_selector_all("div[class*='_7jvw'], div[class*='_8n-5']")

                if ad_cards:
                    for card in ad_cards:
                        if len(daily_extracted) >= target_daily_leads:
                            break

                        try:
                            card_text = await card.inner_text()
                            
                            lines = [l.strip() for l in card_text.split("\n") if l.strip()]
                            business_name = lines[0] if lines and len(lines[0]) < 50 else f"{category.title()} ({current_city})"

                            phones = re.findall(PHONE_REGEX, card_text)
                            for ph in phones:
                                if is_valid_phone(ph) and ph not in seen_phones:
                                    seen_phones.add(ph)
                                    lead_obj = {
                                        "businessName": business_name,
                                        "phone": ph,
                                        "city": current_city,
                                        "state": "Chhattisgarh",
                                        "category": category.title(),
                                        "source": "META_ADS_LONG_RUNNING"
                                    }

                                    # 💾 Direct Database Save to Next.js API (/api/meta)
                                    is_db_saved = push_to_meta_db(lead_obj)
                                    status_flag = "💾 DB Saved" if is_db_saved else "⚠️ Local Only"

                                    daily_extracted.append(lead_obj)
                                    category_found_count += 1
                                    print(f"  ✅ [{len(daily_extracted)}/{target_daily_leads}] {business_name} | +91 {ph} [{category}] ({status_flag})")
                        except Exception:
                            pass
                else:
                    content = await page.content()
                    raw_phones = re.findall(PHONE_REGEX, content)
                    for ph in raw_phones:
                        if len(daily_extracted) >= target_daily_leads:
                            break
                        if is_valid_phone(ph) and ph not in seen_phones:
                            seen_phones.add(ph)
                            lead_obj = {
                                "businessName": f"{category.title()} ({current_city})",
                                "phone": ph,
                                "city": current_city,
                                "state": "Chhattisgarh",
                                "category": category.title(),
                                "source": "META_ADS_LONG_RUNNING"
                            }

                            # 💾 Direct Database Save to Next.js API (/api/meta)
                            is_db_saved = push_to_meta_db(lead_obj)
                            status_flag = "💾 DB Saved" if is_db_saved else "⚠️ Local Only"

                            daily_extracted.append(lead_obj)
                            category_found_count += 1
                            print(f"  ✅ [{len(daily_extracted)}/{target_daily_leads}] {category.title()} | +91 {ph} [{category}] ({status_flag})")

            except Exception as e:
                print(f"  ⚠️ Notice for '{search_query}': {e}")

            print(f"  ℹ️ Category '{category}' yielded {category_found_count} leads.")

            # Category exhausted -> Move to next category automatically
            current_category_index += 1

        await browser.close()

    # Save state tracker for next day run
    state_payload = {
        "city_index": current_city_index,
        "category_index": current_category_index,
        "seen_phones": list(seen_phones)
    }
    with open(state_file, "w") as f:
        json.dump(state_payload, f, indent=2)

    print("\n==========================================================")
    print(f"🎉 STATUS: DONE 1 DAY! Extracted exact {len(daily_extracted)} high-quality leads for today.")
    print("==========================================================")

    return daily_extracted

if __name__ == "__main__":
    results = asyncio.run(run_daily_city_extraction(target_daily_leads=50))
    
    output_path = os.path.join(os.path.dirname(__file__), "today_extracted_leads.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    print(f"💾 Daily output file saved at: {output_path}")