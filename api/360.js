// Vercel server-side proxy for the official 360ba JSON API.
// This forwards the JSON response only; it does not rewrite stream URLs.
module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const upstream = await fetch("https://m.360ba.co/api/v3/new_index", {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store"
    });

    const body = await upstream.text();

    if (!upstream.ok) {
      return res.status(502).json({
        error: "Upstream API request failed",
        upstreamStatus: upstream.status
      });
    }

    let data;
    try {
      data = JSON.parse(body);
    } catch (parseError) {
      return res.status(502).json({
        error: "Upstream API did not return valid JSON"
      });
    }

    if (!data || Number(data.code) !== 200 || !data.data) {
      return res.status(502).json({
        error: "Unexpected upstream API response",
        upstreamCode: data && data.code
      });
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=10, stale-while-revalidate=5");
    return res.status(200).send(JSON.stringify(data));
  } catch (error) {
    console.error("360 API proxy error:", error);
    return res.status(502).json({
      error: "Unable to reach the upstream API"
    });
  }
};
