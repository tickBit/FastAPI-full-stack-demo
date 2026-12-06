uvicorn main:app --reload

The browser uses `http://localhost:5173` for the frontend and
`http://localhost:8000` for the API. Login and registration set an HttpOnly
refresh cookie for a seven-day session. Access tokens expire after one minute.
Logout revokes the refresh session. Existing users can sign in again to start
a refresh session.

Set `REFRESH_COOKIE_SECURE=true` when serving the API over HTTPS.
