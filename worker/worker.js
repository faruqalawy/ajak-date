/**
 * Cloudflare Worker: accepts a date-invitation response and stores one JSON
 * file per submission in a PRIVATE GitHub repository.
 *
 * Required Worker variables:
 *   GITHUB_OWNER  - GitHub account/organization that owns the private repo
 *   GITHUB_REPO   - private repository name (do not use the public website repo)
 *   GITHUB_TOKEN  - fine-grained PAT; Contents: Read and write for that repo
 *   ALLOWED_ORIGIN - e.g. https://faruqalawy.github.io
 */
const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...(origin ? corsHeaders(origin) : {})
    }
  });
}

function utf8ToBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://faruqalawy.github.io";

    if (origin !== allowedOrigin) {
      return json({ error: "Origin not allowed" }, 403);
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, origin);
    }
    if (!env.GITHUB_OWNER || !env.GITHUB_REPO || !env.GITHUB_TOKEN) {
      return json({ error: "Storage is not configured" }, 500, origin);
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 12000) {
      return json({ error: "Payload too large" }, 413, origin);
    }

    let input;
    try {
      input = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400, origin);
    }

    const answers = input?.answers || {};
    const meta = input?.technicalMetadata || {};
    const allowedActivities = Array.isArray(answers.activities)
      ? answers.activities.slice(0, 10).map((item) => cleanText(item, 80)).filter(Boolean)
      : [];

    const record = {
      schemaVersion: 1,
      receivedAt: new Date().toISOString(),
      answers: {
        acceptedInvitation: answers.acceptedInvitation === true,
        availableDay: cleanText(answers.availableDay, 30),
        activities: allowedActivities,
        otherActivity: cleanText(answers.otherActivity, 180),
        respondentName: cleanText(answers.respondentName, 60)
      },
      technicalMetadata: {
        submittedAt: cleanText(meta.submittedAt, 50),
        browserUserAgent: cleanText(meta.browserUserAgent, 400),
        platform: cleanText(meta.platform, 100),
        language: cleanText(meta.language, 35),
        timeZone: cleanText(meta.timeZone, 80),
        screen: cleanText(meta.screen, 40),
        viewport: cleanText(meta.viewport, 40),
        devicePixelRatio: Number.isFinite(Number(meta.devicePixelRatio))
          ? Math.min(Math.max(Number(meta.devicePixelRatio), 0.5), 5)
          : 1,
        browserId: cleanText(meta.browserId, 80)
      }
    };

    if (!record.answers.availableDay || (!record.answers.activities.length && !record.answers.otherActivity)) {
      return json({ error: "Missing required answers" }, 400, origin);
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filePath = "responses/" + timestamp + "-" + crypto.randomUUID() + ".json";
    const apiUrl = "https://api.github.com/repos/" +
      encodeURIComponent(env.GITHUB_OWNER) + "/" +
      encodeURIComponent(env.GITHUB_REPO) +
      "/contents/" + filePath.split("/").map(encodeURIComponent).join("/");

    const githubResponse = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + env.GITHUB_TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ajak-date-response-worker",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: "Save date invitation response",
        content: utf8ToBase64(JSON.stringify(record, null, 2))
      })
    });

    if (!githubResponse.ok) {
      const details = await githubResponse.text();
      console.error("GitHub save failed:", githubResponse.status, details.slice(0, 500));
      return json({ error: "Could not save response" }, 502, origin);
    }

    return json({ ok: true, id: filePath }, 201, origin);
  }
};
