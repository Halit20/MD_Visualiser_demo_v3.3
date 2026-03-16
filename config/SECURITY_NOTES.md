# Security Notes for Plesk Deployment

1. **Web Root Isolation:**
   - ONLY the contents of the built frontend (`dist/` or `/public/` in this repo) should be placed inside the Plesk `public_html` or `httpdocs` directory.
   - The `/api/`, `/storage/`, and `/config/` directories MUST reside outside the web root to prevent direct file access.

2. **HTTPS / SSL:**
   - Enforce HTTPS via Let's Encrypt in Plesk.
   - Set HSTS headers.

3. **Data Anonymization:**
   - Ensure no PII (Personally Identifiable Information) is included in the JSON payloads.
   - `patient_anonymous_id` should be a non-reversible hash or UUID.

4. **Authentication:**
   - The `/api/` endpoints must be protected by JWT or session-based authentication.
   - The frontend should redirect to a login page if unauthorized.

5. **Upload Validation:**
   - Validate MIME types and file extensions strictly on the server.
   - Limit upload file size (e.g., max 10MB).
