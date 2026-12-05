# Building Execellence website

Exported from saved Site version 19, Git commit `cc8c66a4f8b8c10cb0dcee76d5fd14146bb68f5a`. This ZIP contains the original project files at their tracked paths. This README is the only added file.

## Deploy to an external host

1. Extract the ZIP. For GitHub, commit the extracted contents to the root of your repository, including `.gitignore` and `.openai/hosting.json`.
2. On a Git-connected static host, select that repository and branch. Set the project root to the repository root, leave the install and build commands empty, and set the publish directory to `dist`. The project has no package manifest or build dependencies.
3. For a host that accepts file uploads, upload the **contents** of `dist/` to the public web root. The landing page should be served at `/index.html` and its images at `/assets/`. Keep the backend source, SQL and repository configuration outside the public web root.
4. Enable HTTPS and preview the host-provided URL. Check the desktop and mobile layout, both portfolio galleries, and the enquiry form. When ready to move the domain, add `www.buildingexecellence.com` to the new host, then apply the DNS record values it gives you at your DNS provider.

## Preview locally

From the extracted repository root, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open <http://localhost:8000/>. The local copy uses the production enquiry and tracking settings.

## Enquiry form and Google Sheets

The original backend source is `google-apps-script/Code.gs`. The frontend reads the deployed web-app URL from `dist/google-sheets-config.js`:

```text
https://script.google.com/macros/s/AKfycbxMQGteLvq4z_bAX4ofbKkAlRRbgewDuVe7uLrTvsZj1mFG6wa8F8B1axJfTmUUDYEyeQ/exec
```

A frontend hosting move can reuse this URL. Keep the existing Apps Script deployment active and retain its access to the **Client Enquiries** worksheet in the **Building Execellence — Client Enquiries** spreadsheet. The Apps Script runs on Google, independently of the static host.

For a deliberate end-to-end test, submit one clearly marked enquiry and verify the corresponding row in the worksheet. The browser uses a cross-origin POST in `no-cors` mode, so its success message alone cannot confirm that Google wrote the row. A test submission also triggers the production conversion code.

## Google Ads conversion tracking

The Google tag loader and its initialisation are in `dist/index.html`. The destination is `AW-18489592229/hjF3CImE8Y0dEKWTw_BE`, configured in `dist/google-sheets-config.js`. After the form POST resolves, `dist/form.js` pushes `building_execellence_lead` to the data layer and sends a conversion with the submission ID as the transaction ID. Use Google Tag Assistant on the new hostname to check the tag and conversion event.

The original page loads Google's tag script and Google Fonts remotely. The archive preserves those references. The repository also contains `dist/supabase-config.js` and `supabase-schema.sql` from the earlier integration. The current form submits to Apps Script.
