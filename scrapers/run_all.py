import sys
import os
import json
from pymongo import MongoClient

# Add scrapers directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from meta.meta_scraper import extract_meta_ads_leads
from bni.bni_scraper import extract_bni_leads

# Optional MongoDB Push (Agar DB ready hai to .env se URI lega)
MONGO_URI = os.getenv("MONGO_URI", None)

def main():
    print("==================================================")
    print("🚀 STONENOX MATRIX - SYSTEMATIC LEAD EXTRACTION")
    print("==================================================")

    # 1. Run Meta Ads Scraper (Target: 25 Leads)
    meta_leads = extract_meta_ads_leads(max_leads=25)

    # 2. Run BNI Directory Scraper (Target: 25 Leads)
    bni_leads = extract_bni_leads(max_leads=25)

    all_leads = meta_leads + bni_leads

    print("==================================================")
    print(f"📊 SUMMARY: Total Extracted Leads = {len(all_leads)}")
    print("==================================================")

    # 3. Save to Mongo DB if URI is configured, else Print JSON
    if MONGO_URI:
        try:
            client = MongoClient(MONGO_URI)
            db = client["stonenox_matrix"]
            col = db["active_leads"]
            col.create_index("phone", unique=True)

            inserted_count = 0
            for lead in all_leads:
                try:
                    lead["status"] = "PENDING"
                    lead["called"] = False
                    col.insert_one(lead)
                    inserted_count += 1
                except Exception:
                    pass # Skip duplicate phone numbers
            
            print(f"💾 DATABASE UPDATE: {inserted_count} fresh unique leads inserted into Mongo DB!")
        except Exception as err:
            print(f"❌ DB Connection Error: {err}")
    else:
        print("\nℹ️ MONGO_URI environment variable not found.")
        print("💡 Printing Raw JSON Data Output below (Database Preview Mode):\n")
        print(json.dumps(all_leads, indent=2))

if __name__ == "__main__":
    main()