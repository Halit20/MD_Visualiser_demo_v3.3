# Medi Visualizer - Plesk Deployment Guide

This project is designed to be easily migrated to a Plesk hosting environment.

## Folder Structure Mapping

The repository is structured to map cleanly to a secure production environment:

```
/
├── public/       <-- Map this to Plesk's `public_html` or `httpdocs`
│   ├── index.html
│   ├── assets/
│   └── mock/
├── api/          <-- Keep OUTSIDE web root
├── storage/      <-- Keep OUTSIDE web root
└── config/       <-- Keep OUTSIDE web root
```

## Deployment Steps (1 Month Plan)

1. **Build the Frontend:**
   Run `npm run build` in this project. The output will be in the `dist/` folder.
   The contents of `dist/` become your `/public/` folder in Plesk.

2. **Upload to Plesk:**
   - Upload the contents of `dist/` to your domain's `httpdocs` folder in Plesk.
   - Upload the `/api/`, `/storage/`, and `/config/` folders to the directory *above* `httpdocs` (e.g., `/var/www/vhosts/yourdomain.com/`).

3. **Backend Implementation (API Mode):**
   - The frontend is currently configured to use Mock Mode by default.
   - To enable API Mode permanently, you will implement the endpoints defined in `/api/README_API.md` using PHP, Node.js, or Python on your Plesk server.
   - Ensure your backend serves the exact JSON contract defined in the mock sessions.

4. **Security Configuration:**
   - Enable Let's Encrypt SSL in Plesk.
   - Ensure `/storage/` and `/api/` are not accessible directly via the browser.
   - Review `/config/SECURITY_NOTES.md`.

## The JSON Contract

The viewer strictly relies on the JSON schema. As long as your algorithm outputs this schema, the viewer will render it correctly.

```json
{
  "schema_version": "1.0",
  "session_id": "string",
  "patient_anonymous_id": "string",
  "regions": ["head", "chest", "left_arm", ...],
  "timeline": ["t1", "t2", ...],
  "frames": [
    {
      "timepoint": "t1",
      "intensities": { "head": 8 }
    }
  ]
}
```
