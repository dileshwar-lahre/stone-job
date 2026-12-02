import csv
import re
import time
import urllib.parse
from datetime import datetime, timedelta, timezone
from bs4 import BeautifulSoup
import requests

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

GMAIL_REGEX = re.compile(r"\b[a-zA-Z0-9._%+-]+@gmail\.com\b", re.IGNORECASE)
PHONE_REGEX = re.compile(r"(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}")

DATE_PATTERNS = [
    (r"\b([A-Za-z]{3,9}\s+\d{1,2},\s+\d{4})\b", ["%B %d, %Y", "%b %d, %Y"]),
    (r"\b(\d{4}-\d{2}-\d{2})\b", ["%Y-%m-%d"]),
    (r"\b(\d{1,2}/\d{1,2}/\d{4})\b", ["%m/%d/%Y", "%d/%m/%Y"]),
]


def check_recency(text: str, max_months: int = 6) -> tuple[bool, str]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=max_months * 30)

    rel_months = re.search(r"\b(\d{1,2})\s+months?\s+ago\b", text, re.IGNORECASE)
    if rel_months:
        months = int(rel_months.group(1))
        return (months <= max_months, f"{months}_months_ago")

    rel_years = re.search(r"\b(\d{1,2})\s+years?\s+ago\b", text, re.IGNORECASE)
    if rel_years:
        return (False, f"{rel_years.group(1)}_years_ago")

    for pattern, formats in DATE_PATTERNS:
        for match in re.findall(pattern, text):
            for fmt in formats:
                try:
                    dt = datetime.strptime(match, fmt).replace(tzinfo=timezone.utc)
                    if dt < cutoff:
                        return (False, f"older_than_6m:{match}")
                    return (True, f"within_6m:{match}")
                except ValueError:
                    continue

    return (True, "date_not_visible")


def has_external_website(raw_html: str, visible_text: str) -> bool:
    combined = f"{raw_html} {visible_text}"

    fb_redirects = re.findall(r"l\.facebook\.com/l\.php\?u=([^&\"'\s]+)", combined, re.IGNORECASE)
    for raw_u in fb_redirects:
        decoded = urllib.parse.unquote(raw_u).lower()
        if not any(
            skip in decoded
            for skip in ["bing.com/maps", "google.com/maps", "facebook.com", "instagram.com", "whatsapp.com"]
        ):
            return True

    urls = re.findall(r"https?://[^\s\"'<>]+", combined, re.IGNORECASE)
    for u in urls:
        u_low = u.lower()
        if not any(
            allowed in u_low
            for allowed in [
                "facebook.com", "fb.com", "fbcdn.net", "instagram.com",
                "bing.com/maps", "google.com/maps", "whatsapp.com", "w3.org"
            ]
        ):
            return True

    return False


def extract_from_page_url(url: str) -> dict | None:
    resp = requests.get(url, headers=HEADERS, timeout=20)
    html = resp.text
    soup = BeautifulSoup(html, "html.parser")

    title_text = ""
    if soup.title and soup.title.string:
        title_text = soup.title.string.strip()

    og_title = soup.find("meta", property="og:title")
    if og_title and og_title.get("content"):
        title_text = og_title["content"].strip()

    visible_text = soup.get_text(" ", strip=True)
    combined_all = f"{title_text} | {visible_text} | {html}"

    # Skip if external website link found
    if has_external_website(html, visible_text):
        return {"status": "SKIP_HAS_WEBSITE", "url": url, "title": title_text}

    # Extract @gmail.com from mailto or text
    gmails = set(m.lower() for m in GMAIL_REGEX.findall(combined_all))
    for a_tag in soup.find_all("a", href=True):
        href = a_tag["href"]
        if href.lower().startswith("mailto:"):
            addr = href.split(":", 1)[1].split("?", 1)[0].strip().lower()
            if addr.endswith("@gmail.com"):
                gmails.add(addr)

    if not gmails:
        return {"status": "SKIP_NO_GMAIL", "url": url, "title": title_text}

    recent_ok, recency_tag = check_recency(visible_text, max_months=6)
    if not recent_ok:
        return {"status": "SKIP_OLD_POST", "url": url, "title": title_text}

    phones = [p.strip() for p in PHONE_REGEX.findall(visible_text)]
    phone_str = phones[0] if phones else ""

    return {
        "status": "KEPT",
        "page_name": title_text,
        "gmail": sorted(gmails)[0],
        "phone": phone_str,
        "recency": recency_tag,
        "url": url,
    }


def run_pages(page_urls: list[str], out_csv: str = "fb_page_leads.csv") -> None:
    print(f"Checking {len(page_urls)} Facebook page URLs...")
    kept_rows = []
    seen_gmails = set()

    for idx, url in enumerate(page_urls, start=1):
        url = url.strip()
        if not url:
            continue
        print(f"\n[{idx}/{len(page_urls)}] Page: {url}")
        try:
            res = extract_from_page_url(url)
            if not res:
                continue

            status = res.get("status")
            if status != "KEPT":
                print(f"   -> {status} ({res.get('title', '')[:60]})")
            else:
                gmail = res["gmail"]
                if gmail in seen_gmails:
                    print(f"   -> SKIP_DUPLICATE_GMAIL ({gmail})")
                else:
                    seen_gmails.add(gmail)
                    kept_rows.append({
                        "page_name": res["page_name"],
                        "gmail": gmail,
                        "phone": res["phone"],
                        "recency": res["recency"],
                        "url": res["url"],
                    })
                    print(f"   [KEPT] {res['page_name']} | {gmail} | {res['phone'] or 'no-phone'}")
        except Exception as err:
            print(f"   [ERROR] {err}")

        time.sleep(2.5)

    fields = ["page_name", "gmail", "phone", "recency", "url"]
    with open(out_csv, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(kept_rows)

    print(f"\nFinished! Saved {len(kept_rows)} leads to '{out_csv}'")


def load_urls_from_file(filepath: str = "fb_pages.txt") -> list[str]:
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return [line.strip() for line in f if line.strip() and not line.strip().startswith("#")]
    except FileNotFoundError:
        return []


if __name__ == "__main__":
    urls_from_file = load_urls_from_file("fb_pages.txt")
    sample_pages = urls_from_file if urls_from_file else [
        "https://www.facebook.com/Pasadenaplumbing",
    ]
    run_pages(sample_pages, out_csv="fb_page_leads.csv")