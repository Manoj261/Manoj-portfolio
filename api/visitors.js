const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function redisCommand(command) {
  const response = await fetch(UPSTASH_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });

  if (!response.ok) {
    throw new Error(`Redis request failed (${response.status})`);
  }

  const payload = await response.json();
  if (payload.error) throw new Error(payload.error);
  return payload.result;
}

function indiaDateKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!UPSTASH_URL || !UPSTASH_TOKEN) {
    return res.status(503).json({ error: "Visitor counter is not configured" });
  }

  try {
    const visitorId = req.body?.visitorId;
    if (
      typeof visitorId !== "string" ||
      visitorId.length < 8 ||
      visitorId.length > 100 ||
      !/^[a-zA-Z0-9-]+$/.test(visitorId)
    ) {
      return res.status(400).json({ error: "Invalid visitor ID" });
    }

    const todayKey = `portfolio:visitors:daily:${indiaDateKey()}`;

    // SADD counts each browser ID once in each set, even if React retries.
    await redisCommand(["SADD", "portfolio:visitors:total", visitorId]);
    await redisCommand(["SADD", todayKey, visitorId]);
    await redisCommand(["EXPIRE", todayKey, 259200]);

    const [total, today] = await Promise.all([
      redisCommand(["SCARD", "portfolio:visitors:total"]),
      redisCommand(["SCARD", todayKey]),
    ]);

    return res.status(200).json({
      total: Number(total),
      today: Number(today),
      date: indiaDateKey(),
    });
  } catch (error) {
    console.error("Visitor counter error:", error);
    return res.status(500).json({ error: "Unable to retrieve visitor counts" });
  }
}
