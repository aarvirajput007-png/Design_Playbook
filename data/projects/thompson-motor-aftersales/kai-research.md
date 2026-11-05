# Thompson Motor after-service app: research (Kai, 06 Nov 2026)

Evidence: the latest 50 App Store (India) reviews for 8 Indian OEM apps, pulled 06 Nov 2026 from the iTunes RSS feed, plus the store screenshots on the wall. Average stars in that sample: Kia MyKia 1.3, Toyota i-Connect 1.8, Mahindra Adrenox 2.2, Hyundai Bluelink 2.3, myHyundai 2.6, Suzuki Connect 4.0, Tata iRA.ev 4.5, Mahindra For You 4.6. I found no 2025 owner survey on service transparency. The J.D. Power India CSI weights service initiation 26%, advisor 20% and vehicle pick-up 20%, and the 2024 CEI gives after-sales 50% of its weight ([autocarpro](https://www.autocarpro.in/news/mg-ranks-highest-in-india-customer-service-for-second-consecutive-year-113449), [cardekho](https://www.cardekho.com/india-car-news/why-kia-and-audi-are-the-best-car-brands-in-india-according-to-this-customer-experience-survey-33125.htm)).

## What Indian owners actually do after purchase
- **Periodic service**, every 10,000 km or 12 months. It usually starts with a phone call from the dealer, and the car is handed over at the workshop or through pickup and drop.
- **During the visit:** a job card is opened, the estimate and approval happen over a phone call, and photos and the invoice come over WhatsApp.
- **Paperwork with deadlines:** the insurance renewal (yearly, a large ₹ amount), the PUC certificate (every 6–12 months, and you can be fined without it), FASTag recharge, RC and loan EMI. Reviewers ask for these by name: "Fasttag recharge aur insurance claim … live update honi chahiye".
- **Running cost:** many owners log fuel and spend by hand. Adrenox's "Fuel Diary" is on its home screen for that reason.
- **Where the car is, and who has it:** locating the car, chauffeur or family use, and geofence alerts. Chauffeur-driven ownership is common, and one review complains the hotspot "has to be enabled every time … not practical for a chauffeur driven car".
- **Roadside assistance and SOS:** rare, but critical when needed.
- **Resale and second owners:** the RC gets transferred, and the app should follow the car to its new owner.

## What existing Indian OEM apps get wrong (from the reviews)
1. **Login and OTP loops.** Kia, Toyota and Hyundai reviews repeat "enter OTP… it keeps loading", "always getting logged out" and "login takes forever". The daily app fails at the front door.
2. **Stale or false status.** "Status remains of earlier date/time", "trip details always missing", "service done! status still Delayed". Every live value needs a visible *as of* time, and the app has to say honestly when the car is offline.
3. **Booking that goes nowhere.** "Booked an online service but no one responded", "dealer couldn't receive the information", "slot booking unavailable". A booking should be confirmed by a named person and slot, or it shouldn't look booked.
4. **Paid connected features that don't work.** Bluelink and Adrenox reviewers call the subscription "a complete scam" and "waste of money".
5. **Ownership edge cases are dead ends:** second owners, wrong phone numbers, adding a second vehicle, and an old car image after a facelift.
6. **Pressure for five-star ratings.** "They … beg or force to rate 5 star". Feedback should come after the invoice and stay private.
7. **Marketing on home.** myHyundai's home leads with MediBuddy and "eazy PR" offers above the car. MyKia leads with "Book a Kia" and "Test Drive", which existing owners don't need.

## What drives daily opens without gimmicks
- **The car's true state, right now.** Ather's contextual cards ("charging to 50% by 1:06 pm", "tyre pressure low", "movement detected") change with the vehicle, so home is worth glancing at.
- **One number that moves, and why.** CRED's 803 with "12 ↑, what's changed" and cult.fit's "4 workouts this week" are examples. For a car, that could be km this week, ₹ spent this month, or a health status built from real diagnostics. No coins, spin wheels or streaks: nobody should drive to keep a streak alive.
- **Deadlines handled before they hurt.** GPay's "pay within 4 days" sits in red under the biller. For Thompson, PUC, insurance, service due and FASTag balance can each be paid or booked in one tap.
- **A live tracker during service days.** Ather's job-card timeline, Toyota's expected-delivery time and Swiggy-style ETA all apply. Add an "estimate sent → you approved ₹X" step, because surprise bills are the core fear.
- **Utility on every trip:** where I parked, fuel/charge stops, trip log, and share live location with family.
- **Widgets and notifications that carry the answer**, such as "Service in 4 days · Fri 10:00 · Auto Vikas". The owner gets value without opening the app, and that builds trust for the times they do open it.

## Multi-language pitfalls (Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi + English)
- **Line height.** Devanagari matras and Tamil/Malayalam stacked vowels clip at the line heights used for Latin text. Informal tests saw clipping at 1.1 and fixed it at ≥1.6 ([suttacentral](https://discourse.suttacentral.net/t/testing-for-line-height-with-tall-scripts/6196), [articulate](https://community.articulate.com/discussions/discuss/hindi-text-clipping-in-player-ui---looking-for-a-devanagari-safe-font/1242062)). The rules:
  - Set line height per script, not one global value.
  - Never use fixed-height text containers.
  - Avoid clipping masks on labels.
  - Test the top and bottom of every button and chip.
- **Text expansion.** On the wall, Tamil wraps almost every two-word English label onto two lines (GPay's "மொபைல் ரீசார்ஜ்"), and Malayalam runs longer still. The rules:
  - Design tiles and chips to hug their content.
  - Allow 2-line labels everywhere.
  - Keep icons above labels, not beside them.
  - No truncation on primary actions.
- **Size and contrast.** Indic scripts lose legibility first at small sizes and low contrast. Khatabook's grey sub-text is hard to read. Use larger minimum sizes for Indic body text and no light-grey secondary text.
- **Numerals and formats:**
  - Every product on the wall keeps Western digits inside Indic text (₹888, 15ம் தேதி).
  - Use the Indian lakh grouping (₹1,15,900, 4,00,000+; Ather and Jupiter both do).
  - Write dates the Indian way (8 Jan 2026, 09:36 PM), and use km, not "Kms".
  - Use tabular figures for odometer and money.
- **Mixed script is normal.** Owners write reviews in transliterated Latin ("App martham worst…" in Telugu, "App ko bahut update ki jarurat hai" in Hinglish), and Hindi UIs keep English loanwords in Devanagari (रिपोर्ट, रिमाइंडर). So:
  - Search must match transliterated input.
  - Keep loanwords people already say (service, PUC, FASTag, invoice) rather than forcing pure translations.
  - Let users switch language on the first screen and from settings, independently of the phone's locale.
- **Fonts.** Many "international" web fonts have broken Indic shaping. Use one superfamily with real coverage (Noto Sans + Noto Sans Devanagari/Tamil/…, or Mukta/Hind for Devanagari) so weights and x-heights match across scripts.
- **Store listings.** PhonePe's and Paytm's Hindi Play listings translate only the headlines, and the app UI shown is still English. GPay's Hindi listing is in Hinglish written in Latin script. Only GPay's Tamil and Marathi listings show a fully localised UI. Showing real localised UI in Thompson's store listing and landing page would itself set it apart.
