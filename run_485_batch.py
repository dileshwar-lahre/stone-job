import http.client
import json
import re
import time
import os

API_KEY = "adef1e73148fe1677ea412c425fea6118701c3fd"
ALL_JSON = "all_leads.json"
NO_SITE_JSON = "no_website_leads.json"     # MAIN: Bina website wale
HAS_SITE_JSON = "has_website_leads.json"   # ALAG: Website wale
HISTORY_FILE = "used_queries.json"

MAX_CREDITS_PER_RUN = 25          # Ek baar chalane par sirf 25 credits
MAX_TOTAL_CREDITS = 485           # Total 485 credits limit
DATE_FILTER = "after:2026-10-31"  # Pichhle 1 mahine ke active posts

# Multi-Category OR Groups: 1 hi credit mein 8-10 full results nikalne ke liye!
category_groups = [
    ('("mobile detailing" OR "auto detailing" OR "car detailing" OR "ceramic coating")', "Auto Detailing"),
    ('("plumbing" OR "plumber" OR "drain cleaning" OR "water heater")', "Plumbing"),
    ('("roofing" OR "roof repair" OR "gutter cleaning" OR "siding")', "Roofing & Exterior"),
    ('("hvac" OR "ac repair" OR "air conditioning" OR "heating repair")', "HVAC"),
    ('("landscaping" OR "lawn care" OR "tree service" OR "tree removal")', "Landscaping & Tree"),
    ('("pressure washing" OR "soft washing" OR "window cleaning" OR "house washing")', "Pressure Washing"),
    ('("junk removal" OR "dumpster rental" OR "hauling" OR "cleanout")', "Junk Removal"),
    ('("handyman" OR "home remodeling" OR "kitchen remodel" OR "bathroom remodel")', "Remodeling & Handyman"),
    ('("house painting" OR "interior painting" OR "exterior painting" OR "drywall")', "Painting & Drywall"),
    ('("concrete" OR "fence installation" OR "deck builder" OR "paving")', "Concrete & Fencing"),
    ('("electrician" OR "electrical repair" OR "appliance repair" OR "garage door")', "Electrical & Repair"),
    ('("mobile pet grooming" OR "dog grooming" OR "dog trainer" OR "pet sitting")', "Pet Services"),
    ('("septic tank" OR "land clearing" OR "excavation" OR "welding")', "Heavy & Rural Services"),
    ('("house cleaning" OR "maid service" OR "carpet cleaning" OR "deep cleaning")', "Cleaning Services"),
    ('("pest control" OR "pool cleaning" OR "solar" OR "flooring")', "Home Maintenance")
]

regions = [
    ("Texas", "US"), ("Florida", "US"), ("California", "US"), ("Georgia", "US"),
    ("North Carolina", "US"), ("Ohio", "US"), ("Tennessee", "US"), ("Michigan", "US"),
    ("Arizona", "US"), ("Pennsylvania", "US"), ("Illinois", "US"), ("New York", "US"),
    ("Virginia", "US"), ("Washington", "US"), ("Colorado", "US"), ("Alabama", "US"),
    ("South Carolina", "US"), ("Indiana", "US"), ("Missouri", "US"), ("Louisiana", "US"),
    ("Oklahoma", "US"), ("Kentucky", "US"), ("New Jersey", "US"), ("Minnesota", "US"),
    ("UK", "UK"), ("London", "UK"), ("Manchester", "UK"), ("Birmingham UK", "UK"),
    ("Canada", "CA"), ("Ontario", "CA"), ("Toronto", "CA"), ("Alberta", "CA")
]

email_pattern = re.compile(r'[a-zA-Z0-9._%+-]+@gmail\.com', re.IGNORECASE)
phone_pattern = re.compile(r'(?:\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}')
bad_emails = {
    'detailing@gmail.com', 'info@gmail.com', 'test@gmail.com',
    'example@gmail.com', 'email@gmail.com', 'admin@gmail.com', 'contact@gmail.com'
}

def load_json(path, default):
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return default
    return default

def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def get_real_business_name(title, link, email):
    # 1. Title ke aakhiri " - Page Name" se asli naam nikalna
    clean_t = str(title).replace("| Facebook", "").replace("- Facebook", "").strip()
    if " - " in clean_t:
        parts = [p.strip() for p in clean_t.split(" - ") if p.strip()]
        if len(parts) > 0:
            suffix = str(parts[-1])
            if 3 <= len(suffix) <= 55 and not suffix.lower().startswith("http"):
                return suffix

    # 2. Facebook Page URL slug se asli naam nikalna
    m = re.search(r'facebook\.com/([^/?#]+)', str(link))
    if m:
        slug = str(m.group(1))
        skip_slugs = ("groups", "posts", "videos", "photo", "watch", "share", "permalink.php", "people", "profile.php")
        if slug not in skip_slugs and not slug.isdigit():
            pretty = re.sub(r'[._-]+', ' ', slug).strip().title()
            if len(pretty) >= 3:
                return pretty

    # 3. Gmail handle se clean business name banana (100% String Safe)
    handle = str(email).split("@")[0]
    clean_handle = re.sub(r'[\d._-]+', ' ', handle).strip().title()
    return clean_handle if len(clean_handle) >= 3 else handle

def save_all_files(all_leads, used_queries):
    no_site = [r for r in all_leads if not r.get("has_website")]
    has_site = [r for r in all_leads if r.get("has_website")]

    save_json(ALL_JSON, all_leads)
    save_json(NO_SITE_JSON, no_site)
    save_json(HAS_SITE_JSON, has_site)
    save_json(HISTORY_FILE, list(used_queries))

    with open("no_website_gmails.txt", "w", encoding="utf-8") as f:
        f.write("\n".join([r["gmail"] for r in no_site]))
    with open("has_website_gmails.txt", "w", encoding="utf-8") as f:
        f.write("\n".join([r["gmail"] for r in has_site]))

    return len(no_site), len(has_site)

def run_batch():
    all_leads = load_json(ALL_JSON, [])
    used_queries = set(load_json(HISTORY_FILE, []))
    seen_emails = {str(row.get("gmail", "")).lower() for row in all_leads}

    already_spent = len(used_queries)
    if already_spent >= MAX_TOTAL_CREDITS:
        print(f"485 credits ki limit poori ho chuki hai! Total Saved Leads: {len(all_leads)}")
        return

    remaining_budget = min(MAX_CREDITS_PER_RUN, MAX_TOTAL_CREDITS - already_spent)

    queue = []
    for or_query, cat_label in category_groups:
        for reg, country in regions:
            q = f'site:facebook.com {or_query} "{reg}" "@gmail.com" {DATE_FILTER}'
            if q not in used_queries:
                queue.append((q, cat_label, reg, country))

    print(f"Total Credits Used Till Now: {already_spent}/{MAX_TOTAL_CREDITS}")
    print(f"Running Next {remaining_budget} Credits | Existing Leads: {len(all_leads)}\n")

    headers = {
        'X-API-KEY': API_KEY,
        'Content-Type': 'application/json'
    }

    credits_this_run = 0
    leads_this_run = 0

    for q, category, reg, country in queue:
        if credits_this_run >= remaining_budget:
            break

        try:
            conn = http.client.HTTPSConnection("google.serper.dev", timeout=15)
            payload = json.dumps({"q": q})
            conn.request("POST", "/search", payload, headers)
            res = conn.getresponse()
            raw_data = res.read().decode("utf-8")
            conn.close()

            if res.status != 200:
                print(f"HTTP {res.status}: {raw_data[:120]}")
                break

            credits_this_run += 1
            used_queries.add(q)
            data = json.loads(raw_data)
            organic = data.get("organic", [])
            added_now = 0

            for item in organic:
                title = str(item.get("title", "")).replace("\n", " ").strip()
                snippet = str(item.get("snippet", "")).replace("\n", " ").strip()
                link = str(item.get("link", ""))
                combined = f"{title} {snippet}"

                text_clean = combined.replace("@gmail.com", "")
                has_site = bool(re.search(
                    r'https?://(?!www\.facebook\.com|m\.facebook\.com)|www\.(?!facebook\.com)|\b[a-z0-9-]+\.(com|net|org|co\.uk|ca)\b',
                    text_clean,
                    re.IGNORECASE
                ))

                emails = email_pattern.findall(combined)
                phone_match = phone_pattern.search(combined)
                phone = str(phone_match.group(0)).strip() if phone_match else "N/A"

                for raw_email in emails:
                    email = str(raw_email).lower().rstrip(".")
                    if email in bad_emails or email in seen_emails:
                        continue

                    seen_emails.add(email)
                    biz_name = get_real_business_name(title, link, email)

                    all_leads.append({
                        "business_name": biz_name,
                        "gmail": email,
                        "phone": phone,
                        "category": category,
                        "region": reg,
                        "country": country,
                        "has_website": has_site,
                        "facebook_url": link
                    })
                    added_now += 1
                    leads_this_run += 1

            print(f"Credit {credits_this_run}/{remaining_budget} | +{added_now} New | Total Leads: {len(all_leads)} | {category} ({reg}, {country})")
            time.sleep(0.25)

        except Exception as e:
            print(f"Error on {reg}: {e}")
            time.sleep(0.5)

    ns_cnt, hs_cnt = save_all_files(all_leads, used_queries)

    print(f"\n==========================================")
    print(f"RUN COMPLETE! This Run: {credits_this_run} Credits | +{leads_this_run} New Leads")
    print(f"Total 485-Budget Used: {len(used_queries)}/{MAX_TOTAL_CREDITS} Credits")
    print(f"  1. {NO_SITE_JSON}  -> {ns_cnt} Leads (MAIN - Bina Website Wale)")
    print(f"  2. {HAS_SITE_JSON} -> {hs_cnt} Leads (ALAG - Website Wale)")
    print(f"  3. {ALL_JSON}      -> {len(all_leads)} Leads (Master Backup)")
    print(f"==========================================")

if __name__ == "__main__":
    run_batch()
