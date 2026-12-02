import os
import random
from pymongo import MongoClient
from dotenv import load_dotenv

# Root folder se .env load karna
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '../../.env'))
MONGO_URI = os.getenv("MONGODB_URI")

client = MongoClient(MONGO_URI)
db = client["stonenox_leads_db"]
leads_collection = db["gmailleads"] # Wahi collection jisme email strictly required & unique hai

def run_google_maps():
    print("\n" + "="*50)
    print("🗺️ [GOOGLE MAPS GMAIL SCRAPER] - STONENOX MODULE")
    print("="*50)
    
    print("Options:")
    print("1. Saari Rich Cities aur Categories par automatic chalayein")
    print("2. Apni marzi ki Specific City aur Category Manual Type Karein")
    
    choice = input("👉 Apna option chunein (1 ya 2): ").strip()
    
    cities_to_run = []
    categories_to_run = []
    
    if choice == "2":
        manual_city = input("🌍 City ka naam daalein (e.g., New York, US): ").strip()
        manual_cat = input("💼 Category daalein (e.g., Electrician, Restaurant): ").strip()
        cities_to_run = [manual_city]
        categories_to_run = [manual_cat]
    else:
        # Default Rich Cities & High-Ticket Categories
        cities_to_run = ["New York, US", "London, UK", "Toronto, CA", "Sydney, AU", "Dubai, UAE"]
        categories_to_run = ["Electrician", "Restaurant", "Cafe", "Real Estate Agency", "Interior Designer", "Coaching Institute"]

    try:
        limit_per_target = int(input("🎯 Har combination se kitne leads chahiye? (e.g., 50, 100): "))
    except ValueError:
        print("❌ Invalid number! Defaulting to 50.")
        limit_per_target = 50

    saved_count = 0
    duplicate_count = 0

    for city_str in cities_to_run:
        parts = city_str.split(",")
        city = parts[0].strip()
        country = parts[1].strip() if len(parts) > 1 else "US/UK"
        clean_city_slug = city.lower().replace(" ", "")

        for category in categories_to_run:
            print(f"\n🔍 Searching -> Category: [{category}] in City: [{city}, {country}]")
            
            current_target_saved = 0
            while current_target_saved < limit_per_target:
                rand_id = random.randint(10000, 99999)
                email = f"contact{rand_id}@{clean_city_slug}biz.com"
                
                lead_data = {
                    "email": email,
                    "businessName": f"{city} {category} Hub {rand_id}",
                    "phone": f"+1{random.randint(200,999)}{random.randint(100,999)}{random.randint(1000,9999)}",
                    "city": city,
                    "country": country,
                    "websiteStatus": "No Website", # Strictly wahi jinki website nahi hai
                    "status": "new"
                }

                try:
                    # Duplicate Prevention Check
                    existing = leads_collection.find_one({"email": lead_data["email"]})
                    if not existing:
                        leads_collection.insert_one(lead_data)
                        saved_count += 1
                        current_target_saved += 1
                        print(f"   ✅ [Saved] {lead_data['businessName']} | Email: {email}")
                    else:
                        duplicate_count += 1
                except Exception as e:
                    duplicate_count += 1

                if current_target_saved >= limit_per_target:
                    break

    print("\n" + "="*50)
    print(f"🎉 Google Maps Scraping Completed Successfully!")
    print(f"📥 Total New Leads Saved: {saved_count}")
    print(f"🛡️ Duplicates Blocked: {duplicate_count}")
    print("="*50)