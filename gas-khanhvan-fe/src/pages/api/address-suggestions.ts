import type { NextApiRequest, NextApiResponse } from "next";

export default async function addressSuggestions(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length < 3 || query.length > 160) return res.status(400).json({ suggestions: [] });
  const key = process.env.GOONG_API_KEY;
  if (!key) return res.status(503).json({ suggestions: [] });

  const url = new URL("https://rsapi.goong.io/v2/place/autocomplete");
  url.search = new URLSearchParams({
    input: query, api_key: key, limit: "5", has_deprecated_administrative_unit: "false",
  }).toString();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) return res.status(502).json({ suggestions: [] });
    const data = await response.json();
    if (data.status === "ZERO_RESULTS") return res.status(200).json({ suggestions: [] });
    if (!Array.isArray(data.predictions) || (data.status && data.status !== "OK")) {
      return res.status(502).json({ suggestions: [] });
    }
    const descriptions = data.predictions
      .map((prediction: { description?: unknown } | null) => prediction?.description)
      .filter((value: unknown): value is string => typeof value === "string" && !!value.trim() && value.length <= 500);
    return res.status(200).json({ suggestions: Array.from(new Set<string>(descriptions)).slice(0, 5) });
  } catch {
    return res.status(502).json({ suggestions: [] });
  }
}
