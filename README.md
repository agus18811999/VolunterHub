# VolunteerHub V3.4
Separate landing page, marketplace, rich program detail, checkout simulation and confirmation.
20 categories × 50 demo programs (1,000 total). No actual bookings, payment or sensitive data collection.
## Live catalogue
Google Sheets: https://docs.google.com/spreadsheets/d/1c7QO9vSnqv--uEf4wVpN43rhOXyn-Kk-Ve8Z49hst6g/edit
Apps Script project: https://script.google.com/u/0/home/projects/1WwM6F6NYwzzq_1IyOdUD_GDjotw2Rnj01JdH0DewziEtWABhnVZBrMdr/edit
The API URL is configured in config.js; code.gs is the backend source. The spreadsheet stays private. Only explicit demo rows are returned. Catalogue filters and pagination are server-side. No POST booking write or payment is enabled. The Checkout confirmation is session-only.
## Static hosting
Upload the extracted website files and assets to the same directory. Open index.html on a static web server. Do not upload code.gs as server-side executable; it is for Apps Script. Keep the API URL in config.js. The production ZIP uses the configured live API; all 1,000 programs reside in Google Sheets. 
## Maintenance
To refresh catalogue caches run refreshCatalogue() in Apps Script after updates. To change API source paste code.gs, run testVolunteerHub(), then update the web app deployment version. Program data is illustrative and must be verified by organizers before accepting real registrations.

V3.2 adds theme-specific illustrative daily schedules, 10 FAQs, refined gallery, checkout form, confirmation receipt, marketplace sidebar, and context-specific CTAs.

V3.3: context-specific three-column CTAs, true speed monitor, parallel initial requests, in-flight coalescing, session cache (demo data only; TTL 2–5 minutes), debounce, and detail prefetch on hover. Cold API requests can still take several seconds.

V3.4: catalogue card redesign, theme-specific colored badges, fixed catalogue prices unchanged; program availability remains unverified and payment is not active.

V3.4.2: 52 unique programs per full page (13 rows × 4 columns on desktop), composite two parallel API pages of 26.

V3.5: 20 real-company reference prospects, linked to official sites, displayed in an automatic billboard carousel on all five pages. Prospects only, no claimed partnership or sponsorship.

V3.5.1: logo-only autoslider on all five pages. Original brand assets and source references in assets/partners/sources.json; logos indicate independent reference prospects, not sponsorship.

### V3.6 — CSR & partnership intake
- Landing rhythm compacted; CSR and Become a Partner sections link to separate forms.
- CSR and Partnership Applications tabs accept write-only submissions through the same Google Apps Script deployment (never returned by GET).
- 26 information fields, consent, server-side validation, reference IDs, duplicate request protection, basic quota, and no collected payment.
- Business contact and program data are stored in private Sheets, not in the public catalogue. 
