import os
import time
import requests

INPUT_FILE = "domains.txt"
OUTPUT_FILE = "data.txt"

# Anti-block ke liye User-Agent headers
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,"
        " like Gecko) Chrome/120.0.0.0 Safari/537.36"
    )
}


def check_and_filter_broken_sites():
  if not os.path.exists(INPUT_FILE):
    print(
        f"[ERROR] '{INPUT_FILE}' file nahi mili! Pehle domains generate kar lo."
    )
    return

  # domains.txt se saare domains read karo
  with open(INPUT_FILE, "r", encoding="utf-8") as f:
    domains = [line.strip() for line in f if line.strip()]

  print(
      f"[START] Total {len(domains)} domains check ho rahe hain for problems...\n"
  )

  broken_leads = []

  for idx, domain in enumerate(domains, 1):
    url = f"http://{domain}"
    print(f"[{idx}/{len(domains)}] Checking: {domain}...", end=" ", flush=True)

    issue = None
    try:
      # Site par request bhej kar status check kar rahe hain
      response = requests.get(
          url, headers=HEADERS, timeout=6, allow_redirects=True
      )

      # Agar 400 ya 500 series ka error hai
      if response.status_code >= 400:
        issue = f"HTTP Error {response.status_code}"
      else:
        # Check karo kya site parked ya for sale toh nahi hai
        page_text = response.text.lower()
        if (
            "domain is for sale" in page_text
            or "parked domain" in page_text
            or "buy this domain" in page_text
        ):
          issue = "Parked / For Sale"
        else:
          print("Live & OK")

    except requests.exceptions.ConnectionError:
      # Sabse hot lead: DNS down ya website exist hi nahi karti!
      issue = "DNS / Host Down (No Website)"
    except requests.exceptions.Timeout:
      issue = "Connection Timeout"
    except Exception as e:
      issue = f"Error: {str(e)[:25]}"

    # Agar koi problem milti hai, toh use broken list mein daal do
    if issue:
      print(f"🔥 PROBLEM FOUND: {issue}")
      broken_leads.append(f"{domain} | Issue: {issue}")

    time.sleep(0.3)  # Fast aur safe check ke liye chota delay

  # Saari problem wali sites ko 'data.txt' mein save kar do
  with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    for lead in broken_leads:
      f.write(lead + "\n")

  print(
      "\n================================================================"
  )
  print(f"[DONE] Health check complete!")
  print(f"Total Problem / Broken Sites found: {len(broken_leads)}")
  print(f"Successfully saved to '{OUTPUT_FILE}'!")
  print("================================================================")


if __name__ == "__main__":
  check_and_filter_broken_sites()