# Booking → Google Sheets setup

This site has **no backend and no n8n**. When a client books, the page sends the
form straight to a **Google Apps Script web app**, which appends one row to a
Google Sheet. That's the whole system — no email, no calendar, no Meet link.

```
Client fills the form  →  Apps Script web app (/exec)  →  row in the Bookings sheet
```

## One-time setup

1. **Create the script**
   - Open (or create) the Google Sheet that will hold the bookings.
   - Copy its ID from the URL: `https://docs.google.com/spreadsheets/d/<THIS_IS_THE_ID>/edit`.
   - Go to <https://script.google.com> ▸ **New project** (or, from the sheet,
     **Extensions ▸ Apps Script**).
   - Delete the default code and paste in [`google-apps-script.gs`](./google-apps-script.gs).
   - Set `SHEET_ID` at the top of the script to your sheet's ID. **Save.**

2. **Deploy it as a web app**
   - **Deploy ▸ New deployment ▸** gear icon ▸ **Web app**.
   - **Execute as:** Me
   - **Who has access:** **Anyone** ← must be plain "Anyone", *not* "Anyone with Google account".
   - **Deploy**, then **Authorise access**. On the "Google hasn't verified this app"
     screen, click **Advanced ▸ Go to … (unsafe)** ▸ **Allow** (it's your own script).
   - Copy the **Web app URL** (it ends in `/exec`).

3. **Point the website at it**
   - In the project root, copy `.env.example` to `.env`.
   - Set `VITE_BOOKING_WEBHOOK_URL` to the `/exec` URL.
   - Rebuild: `npm run build`.

## Changing the script later

After editing `google-apps-script.gs`, redeploy with:
**Deploy ▸ Manage deployments ▸ ✏️ Edit ▸ Version: _New version_ ▸ Deploy.**
Selecting **New version** is required — otherwise the change doesn't take effect.
The `/exec` URL stays the same, so `.env` needs no update.

## The sheet

The script writes (and creates on first use) a tab called **Bookings** with columns:

| Received | Booking ID | Name | Email | Service | Call type | Note | Start | End | Timezone |
|----------|-----------|------|-------|---------|-----------|------|-------|-----|----------|

The **Booking ID** (`#` + first 3 letters of the name + `ddMM` of the call date) is
generated in the browser ([`src/lib/booking.js`](../src/lib/booking.js)) and sent with
the row. Since there's no email, follow up with each client manually from the sheet.

## Testing it works

```sh
# Replace the URL. A 302 → script.googleusercontent.com/echo means success;
# follow that Location with a GET to see {"ok":true}.
curl -si -X POST "<YOUR_EXEC_URL>" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data "name=Test&email=test@example.com&service=Test&note=please+delete"
```

A new row should appear in the Bookings sheet. Delete any test rows afterwards.
