# TODO: Implement Emailing PDF on Subsidy Download

## Steps to Complete

- [ ] Add fastapi-mail to backend/requirements.txt
- [ ] Create backend/email_utils.py for email configuration and sending
- [ ] Modify backend/main.py /generate-subsidy-pdf endpoint to accept optional email and send PDF
- [ ] Update solarterrain-frontend/src/pages/SubsidyApplicationForm.js to store email in localStorage after submission
- [ ] Modify solarterrain-frontend/src/pages/SubsidySelection.js downloadPDF to call backend with email
- [ ] Install backend dependencies
- [ ] Test email sending functionality
