# Public response storage setup

The website is a static GitHub Pages site. It cannot safely write to GitHub directly because a GitHub write token embedded in public JavaScript would be exposed. The Cloudflare Worker keeps the token server-side and writes each submission as a separate JSON file into this same **public** repository.

## Public visibility warning

Every response committed under `responses/` becomes public. Anyone who can access this repository can read and copy those JSON files, whether or not you personally share the repository link. Do not use this setup for sensitive or confidential responses.

The form now displays this fact to the respondent and requires them to acknowledge it before continuing. It records an answer (day and activity) plus limited browser/device metadata. It does not request GPS location, and the website does not put an IP address in the JSON file.

## 1. Create a GitHub fine-grained token

Create a fine-grained personal access token with access limited to this repository:

`faruqalawy/ajak-date`

Grant **Contents: Read and write** (Metadata read access is automatic). Keep this token secret.

## 2. Deploy the Worker

1. Open the Cloudflare dashboard and go to **Workers & Pages**.
2. Create a Worker, then replace its starter code with the contents of `worker.js`.
3. Add these Worker variables:
   - `GITHUB_OWNER` = `faruqalawy`
   - `GITHUB_REPO` = `ajak-date`
   - `ALLOWED_ORIGIN` = `https://faruqalawy.github.io`
4. Add `GITHUB_TOKEN` as a **secret**, not a plain-text variable.
5. Deploy the Worker and copy its `workers.dev` URL.

## 3. Connect the website

Open `config.js` in this repository and set:

```js
window.APP_CONFIG = {
  responseApiUrl: "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev"
};
```

The Worker accepts POST requests at its root URL. Commit the change and reload the website.

## 4. Read submissions

Each successful submission is saved as a separate file under `responses/` in this public repository. Files include the selected day, activity choices, optional custom activity, submission time, browser/OS details, language, time zone, screen dimensions, and a random browser ID. No respondent name field is collected.

## Technical notes

- The random browser ID is stored in localStorage. It can help distinguish repeated visits from the same browser profile, but it does not identify a person and can change when browser storage is cleared or another browser/device is used.
- Browser/device metadata is approximate and is not proof of identity.
- CORS allows normal browser submission only from the configured GitHub Pages origin, but it is not authentication against scripts or bots. Consider rate limiting if spam becomes a problem.
- The Worker must be deployed and `responseApiUrl` configured before submissions are actually stored.
