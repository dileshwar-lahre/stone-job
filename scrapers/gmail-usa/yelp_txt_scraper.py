import random
import time
from urllib.parse import parse_qs, urlparse
from bs4 import BeautifulSoup
import requests

CITIES = [
    "New York, NY",
    "Los Angeles, CA",
    "Chicago, IL",
    "Houston, TX",
    "Phoenix, AZ",
    "Philadelphia, PA",
    "San Antonio, TX",
    "San Diego, CA",
    "Dallas, TX",
    "Austin, TX",
]

CATEGORIES = [
    "Plumbers",
    "Roofers",
    "Electricians",
    "HVAC",
    "Painters",
    "Locksmiths",
    "Landscapers",
    "Movers",
    "Contractors",
    "Handyman",
]

USER_AGENTS = [
    (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,"
        " like Gecko) sifat/120.0.0.0 Safari/537.36"
    ),
    (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15"
        " (KHTML, like Gecko) Version/17.2.1 Safari/605.1.15"
    ),
]

OUTPUT_FILE = "domains.txt"


def save_domains(unique_domains):
  with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    for d in sorted(unique_domains):
      f.write(d + "\n")


def scrape_duckduckgo_optimized():
  unique_domains = set()

  try:
    with open(OUTPUT_FILE, "r", encoding="utf-8") as f:
      for line in f:
        if line.strip():
          unique_domains.add(line.strip())
  except FileNotFoundError:
    pass

  print(
      "[START] Optimized DuckDuckGo Scraper Running (Handling 202 & Slow"
      " Responses)...\n"
  )

  for city in CITIES:
    print(f"\n📍 Scanning City: {city}")

    for cat in CATEGORIES:
      query = f"{cat} in {city} official website"
      url = f"https://html.duckduckgo.com/html/?q={query.replace(' ', '+')}"
      headers = {"User-Agent": random.choice(USER_AGENTS)}

      added = 0
      for attempt in range(2):  # Retry mechanism agar 202 aaye
        try:
          res = requests.post(
              url, headers=headers, data={"q": query}, timeout=12
          )
          if res.status_code in (200, 202):
            # 202 ho ya 200, HTML parse karke dekhte hain links milte hain kya
            soup = BeautifulSoup(res.text, "html.parser")

            for a in soup.find_all("a", class_="result__url", href=True):
              href = a["href"]
              if "uddg=" in href:
                try:
                  parsed_query = parse_qs(urlparse(href).query)
                  href = parsed_query.get("uddg", [href])[0]
                except Exception:
                  pass

              if (
                  "http" in href
                  and "duckduckgo" not in href
                  and "yelp" not in href
                  and "facebook" not in href
                  and "instagram" not in href
                  and "yellowpages" not in href
              ):
                try:
                  parsed = urlparse(href)
                  domain = parsed.netloc
                  if domain.startswith("www."):
                    domain = domain[4:]
                  domain = domain.split(":")[0]
                  if (
                      domain
                      and "." in domain
                      and domain not in unique_domains
                      and len(domain) > 3
                  ):
                    unique_domains.add(domain)
                    added += 1
                except Exception:
                  continue
            break  # Agar successfully parse ho gaya toh retry loop tod do
          else:
            time.sleep(2)
        except Exception:
          time.sleep(2)

      save_domains(unique_domains)
      if added > 0:
        print(
            f"   -> [{cat}] Added {added} new domains | Total:"
            f" {len(unique_domains)}"
        )
      else:
        print(f"   -> [{cat}] 0 found (Retrying next...)")

      time.sleep(random.uniform(2.0, 4.0))  # Thoda aur safe gap taaki 202 na aaye

  print(
      f"\n[DONE] Finished! Total unique domains in '{OUTPUT_FILE}':"
      f" {len(unique_domains)}"
  )


if __name__ == "__main__":
  scrape_duckduckgo_optimized()