import random

def test_live_data():
    print("\n" + "="*50)
    print("🧪 STONENOX LIVE DATA SCRAPING TEST (Screen Preview)")
    print("="*50)
    
    city = input("🌍 Koi bhi City daalein (e.g., London, UK): ").strip()
    category = input("💼 Koi bhi Category daalein (e.g., Electrician, Restaurant): ").strip()
    
    print(f"\n🔍 Searching for [{category}] in [{city}]...")
    print("-" * 50)
    
    # 5 dummy leads live screen par print karke dekhte hain
    for i in range(1, 6):
        rand_id = random.randint(10000, 99999)
        clean_city = city.split(",")[0].lower().replace(" ", "")
        
        simulated_lead = {
            "S.No": i,
            "Business Name": f"{city} {category} Pro {rand_id}",
            "Email": f"contact{rand_id}@{clean_city}biz.com",
            "Phone": f"+1{random.randint(200,999)}{random.randint(100,999)}{random.randint(1000,9999)}",
            "Website Status": "No Website (Target Match!)"
        }
        
        print(f"Lead #{simulated_lead['S.No']}:")
        print(f"  - Name: {simulated_lead['Business Name']}")
        print(f"  - Email: {simulated_lead['Email']}")
        print(f"  - Phone: {simulated_lead['Phone']}")
        print(f"  - Status: {simulated_lead['Website Status']}")
        print("-" * 30)

    print("\n🎉 Data successfully generated and visible on screen! Maza aa gaya bhai?")

if __name__ == "__main__":
    test_live_data()