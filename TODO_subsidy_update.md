# Subsidies Flow Update TODO

## Current Status
- [x] Analyzed Subsidies.js, useSubsidyCalculator.js, subsidy_pdf.py.
- [x] Confirmed no existing email; plan to add smtplib + .env.
- [x] Plan approved by user.

## Implementation Steps
1. [ ] Edit solarterrain-frontend/src/pages/Subsidies.js: Remove calculator, simplify form, add preview calc in submit, update POST/success display.
2. [ ] Minor adapt useSubsidyCalculator.js if needed (likely not).
3. [ ] Edit backend/main.py: Update /apply-with-form endpoint for new fields, add backend calc, call PDF gen, integrate email send.
4. [ ] Create backend/email_utils.py: SMTP function with Gmail TLS.
5. [ ] Minor update backend/subsidy_pdf.py for single subsidy.
6. [ ] Update backend/requirements.txt: Add python-dotenv.
7. [ ] Create backend/.env.example for SMTP config.
8. [ ] Test: pip install -r backend/requirements.txt; Run backend/frontend; Submit form, check DB/email/PDF.
9. [ ] Update tests if needed (Subsidies.test.js, backend tests).
10. [ ] Clean up: Remove unused code (e.g., file uploads, parseSubsidyText).

Progress: 0/10 complete.
