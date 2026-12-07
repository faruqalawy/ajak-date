# Private response storage setup

The website is hosted as a static GitHub Pages site. A static page must not contain a GitHub write token: anyone can inspect the JavaScript and reuse that token. The Worker below keeps the token on the server and writes each submission as a separate JSON file.

## 1. Create a private repository for answers

Create a new **private** GitHub repository, for example:

`faruqalawy/ajak-date-responses`

Initialize it with a README so it has a default branch. Do not use the public `ajak-date` website repository for response data.

## 2. Create a GitHub fine-grained token

Create a fine-grained personal access token with access limited to the private response repository. Grant **Contents: Read and write** (Metadata read access is automatic). Keep this token secret.

## 3. Deploy the Worker

1. Open the Cloudflare dashboard and go to **Workers & Pages**.
2. Create a Worker, then replace its starter code with the contents of `worker.js`.
3. Add these Worker variables:
   - `GITHUB_OWNER` = `faruqalawy`
   - `GITHUB_REPO` = `ajak-date-responses` (or the private repository name you created)
   - `ALLOWED_ORIGIN` = `https://faruqalawy.github.io`
4. Add `GITHUB_TOKEN` as a **secret**, not a plain-text variable.
5. Deploy the Worker and copy its `workers.dev` URL.

## 4. Connect the website

Open `config.js` in this repository and set:

```js
window.APP_CONFIG = {
  responseApiUrl: "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev"
};
```

The Worker accepts POST requests at its root URL. Commit the change and reload the website.

## 5. Read submissions

Each successful submission is saved as a separate file under `responses/` in the private repository. Files include the selected day, activity choices, any custom activity, optional name, submission time, browser/OS details, language, time zone, screen dimensions, and a random browser ID.

## Privacy and limitations

- The page tells the respondent which technical details are recorded. It does **not** request GPS location, collect IP addresses in the JSON, or attempt covert device fingerprinting.
- The random browser ID is stored in localStorage. It can distinguish repeated visits from the same browser profile, but it does not identify a person and can change when browser storage is cleared or a different device/browser is used.
- Browser and device metadata are approximate clues, not proof of identity. The optional name field is more reliable for distinguishing your own test submissions from someone else's.
- CORS restricts normal browser submissions to the configured website origin, but it is not authentication against scripts or bots. For a public endpoint, consider adding Cloudflare Turnstile or a rate-limit rule if spam becomes a problem.
- The website will show a warning until `responseApiUrl` is configured. No answer is uploaded to GitHub until the Worker is deployed and connected.
