const OWNER = "horiseytechnologies";
const REPO = "abraka-life";
const FILE_PATH = "data/maps/world-map.json";
const API = "https://api.github.com";

function send(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Use POST to publish a world map." });
  }

  const token = process.env.ABRAKA_GITHUB_TOKEN;
  if (!token) {
    return send(res, 503, {
      error: "Map publishing is not configured yet. Add ABRAKA_GITHUB_TOKEN to the Vercel project environment variables."
    });
  }

  try {
    const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    if (raw.length > 2_000_000) return send(res, 413, { error: "Map export is larger than the 2 MB publishing limit." });
    const map = typeof req.body === "object" && req.body !== null ? req.body : JSON.parse(raw);

    if (!map || map.schemaVersion !== 2 || !map.dimensions || !Array.isArray(map.cells) || !Array.isArray(map.features)) {
      return send(res, 400, { error: "This is not a valid Abraka Life World Map Workshop v2 export." });
    }

    const width = Number(map.dimensions.width);
    const height = Number(map.dimensions.height);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 8 || height < 8 || width > 300 || height > 300) {
      return send(res, 400, { error: "Map dimensions must be whole numbers between 8 and 300." });
    }

    const ids = new Set();
    for (const f of map.features) {
      if (!f || typeof f.id !== "string" || !f.id.trim() || ids.has(f.id)) {
        return send(res, 400, { error: "Every placed object must have a unique permanent ID." });
      }
      ids.add(f.id);
      if (![f.x, f.y, f.w, f.h].every(Number.isInteger) || f.x < 0 || f.y < 0 || f.w < 1 || f.h < 1 || f.x + f.w > width || f.y + f.h > height) {
        return send(res, 400, { error: "Invalid object footprint: " + f.id });
      }
      if (typeof f.kind !== "string" || typeof (f.assetId || f.kind) !== "string") {
        return send(res, 400, { error: "Every placed object needs an asset ID and kind." });
      }
    }

    for (const c of map.cells) {
      if (!c || !Number.isInteger(c.x) || !Number.isInteger(c.y) || c.x < 0 || c.y < 0 || c.x >= width || c.y >= height || typeof c.kind !== "string") {
        return send(res, 400, { error: "The map contains an invalid tile." });
      }
    }

    const published = {
      ...map,
      mapName: String(map.mapName || "Abraka World").slice(0, 120),
      source: {
        ...(map.source || {}),
        editor: "Abraka Life World Map Workshop",
        publishedAt: new Date().toISOString(),
        publishedTo: "Abraka Life runtime"
      },
      reviewRequired: false
    };
    const content = JSON.stringify(published, null, 2);
    const headers = {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    };

    const current = await fetch(`${API}/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`, { headers });
    let sha;
    if (current.ok) {
      const file = await current.json();
      sha = file.sha;
    } else if (current.status !== 404) {
      const detail = await current.text();
      return send(res, 502, { error: "Could not check the current world map in GitHub.", detail: detail.slice(0, 500) });
    }

    const commit = await fetch(`${API}/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `Publish world map: ${published.mapName}`,
        content: Buffer.from(content, "utf8").toString("base64"),
        branch: "main",
        ...(sha ? { sha } : {})
      })
    });

    const result = await commit.json();
    if (!commit.ok) {
      return send(res, 502, {
        error: "GitHub could not publish the map.",
        detail: result.message || "Unknown GitHub API error."
      });
    }

    return send(res, 200, {
      success: true,
      mapName: published.mapName,
      objects: published.features.length,
      tiles: published.cells.length,
      commit: result.commit?.sha || null,
      commitUrl: result.commit?.html_url || null,
      runtimeFile: FILE_PATH,
      message: "Map committed. Vercel will deploy the updated Abraka Life world from the main branch."
    });
  } catch (error) {
    return send(res, 500, { error: "Map publishing failed.", detail: String(error?.message || error) });
  }
}
