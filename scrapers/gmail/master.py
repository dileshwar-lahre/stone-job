import sys
import os

sys.path.append(os.path.dirname(__file__))

from scrapers.gmail.real_gmail_extractor import run_insta_trip_scraper

def main():
    while True:
        print("\n" + "="*50)
        print("👑 STONENOX GMAIL MARKETING MASTER CONTROLLER 👑")
        print("="*50)
        print("1. Run Instagram & TripAdvisor Gmail Scraper (US, UK, CA, AU)")
        print("2. Exit System")
        print("="*50)
        
        choice = input("👉 Apni choice enter karein (1 or 2): ").strip()
        
        if choice == "1":
            run_insta_trip_scraper()
        elif choice == "2":
            print("👋 Exiting Stonenox Master Controller. Goodbye bhai!")
            break
        else:
            print("❌ Invalid choice! Please select 1 or 2.")

if __name__ == "__main__":
    main()