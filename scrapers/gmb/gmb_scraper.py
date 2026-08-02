import asyncio
import json
import os
import re
import requests
from playwright.async_api import async_playwright

# Dedicated Next.js GMB API Endpoint
GMB_API_ENDPOINT = "http://localhost:3000/api/gmb"
PHONE_REGEX = r'(?:(?:\+91|91|0)[\-\s]?)?([6789]\d{9})\b'

CITIES = ["Bilaspur", "Raipur", "Durg", "Bhilai"]
CATEGORIES = ["Real Estate Builder", "Interior Designer", "Solar Panel Installer", "Car Showroom"]

def push_to_gmb_db(lead_obj):
    try:
        res = requests.post(GMB_API_ENDPOINT, json=lead_obj, timeout=5)
        return res.status_code == 200
    except Exception:
        return False

async def run_gmb_extraction(target_count=30):
    extracted = []
    seen_phones = set()

    print("==========================================================")
    print("🚀 [STONENOX] GMB (GOOGLE MAPS) DATA MINER STARTED")
    print("==========================================================")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        for city in CITIES:
            for cat in CATEGORIES:
                if len(extracted) >= target_count:
                    break

                search_query = f"{cat} in {city} Chhattisgarh"
                print(f"\n🔍 Searching GMB for: '{search_query}'...")
                
                url = f"https://www.google.com/maps/search/{search_query.replace(' ', '+')}"

                try:
                    await page.goto(url, wait_until="domcontentloaded", timeout=30000)
                    await page.wait_for_timeout(3000)

                    # Scroll results panel
                    for _ in range(3):
                        await page.mouse.wheel(0, 1500)
                        await page.wait_for_timeout(1000)

                    content = await page.content()
                    phones = re.findall(PHONE_REGEX, content)

                    # Extract business headings
                    elements = await page.query_selector_all("a.hfR3e, div.qBF1Pd, div.fontHeadlineSmall")

                    for el in elements:
                        if len(extracted) >= target_count:
                            break

                        b_name = await el.inner_text()
                        if b_name and len(b_name) > 3 and len(b_name) < 60:
                            for ph in phones:
                                if ph not in seen_phones:
                                    seen_phones.add(ph)
                                    lead_obj = {
                                        "businessName": b_name.strip(),
                                        "phone": ph,
                                        "city": city,
                                        "category": cat,
                                        "state": "Chhattisgarh",
                                        "source": "GOOGLE_MAPS"
                                    }
                                    
                                    saved = push_to_gmb_db(lead_obj)
                                    extracted.append(lead_obj)
                                    print(f"  ✅ [GMB] Saved: {b_name[:30]} | +91 {ph}")
                                    break
                except Exception as e:
                    print(f"  ⚠️ GMB search notice: {e}")

        await browser.close()
    
    print(f"\n🎉 Total GMB Extracted: {len(extracted)}")
    return extracted

if __name__ == "__main__":
    asyncio.run(run_gmb_extraction(30))