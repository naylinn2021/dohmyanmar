
const UPSTREAM_API = "https://api.gvapi.cc/api/matches";

module.exports = async (req, res) => {
  // GET request only
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({
      success: false,
      message: "Method Not Allowed"
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(
      `${UPSTREAM_API}?t=${Date.now()}`,
      {
        method: "GET",
        headers: {
          "Accept": "application/json"
        },
        signal: controller.signal
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        message: "Upstream API Error",
        status: response.status
      });
    }

    const data = await response.json();

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, max-age=0");

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load match data"
    });
  }
};
