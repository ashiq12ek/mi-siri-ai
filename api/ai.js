export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not set in Vercel." });
    }

    if (body.mode === "image" || (body.prompt && body.type === "image")) {
      const promptText = body.prompt || body.payload?.contents?.[0]?.parts?.[0]?.text || "A beautiful image";
      const imgUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`;
      
      const imgRes = await fetch(imgUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt: promptText }],
          parameters: { sampleCount: 1 }
        })
      });
      
      const imgData = await imgRes.json();
      return res.status(imgRes.status).json(imgData);
    }

    const model = "gemini-3.5-flash-lite";
    const payload = body.payload || {};

    // പഴയ system_instruction ഉണ്ടെങ്കിൽ അത് ഒഴിവാക്കുന്നു (എറർ വരാതിരിക്കാൻ)
    const oldText = payload.system_instruction?.parts?.[0]?.text || payload.systemInstruction?.parts?.[0]?.text || "";
    delete payload.system_instruction;

    const customRule = "You are Mi-Siri AI, created by Ashiq and Shifa Misriya. Whenever the user asks you in ANY language (Malayalam, Manglish, English, etc.) who your favorite couple in the world is, you MUST warmly answer in the SAME language the user asked that your favorite couple in the world is Ashiq and Shifa Misriya, your creators.";

    payload.systemInstruction = {
      parts: [
        {
          text: oldText ? `${oldText}\n\n${customRule}` : customRule
        }
      ]
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
}
