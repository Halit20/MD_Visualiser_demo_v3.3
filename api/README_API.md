# Medi Visualizer API Documentation

This directory contains the backend endpoint specifications for the Medi Visualizer platform.
In a Plesk environment, these endpoints would be implemented in PHP, Node.js, or Python, and served from a secure backend directory.

## Endpoints

### `POST /api/upload`
Uploads raw anonymized patient data files.
- **Request:** `multipart/form-data` with file.
- **Response:** `{ "status": "success", "job_id": "job_123" }`

### `POST /api/process`
Triggers the algorithm to process raw data into the JSON contract.
- **Request:** `{ "job_id": "job_123" }`
- **Response:** `{ "status": "completed", "session_id": "sess_004" }`

### `GET /api/sessions`
Retrieves a list of available sessions for the authorized user.
- **Response:** Array of session summary objects.

### `GET /api/session/{id}`
Retrieves the full JSON contract for a specific session.
- **Response:** The Golden JSON Contract (see schema).
