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
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not set in Vercel." });
    }

    const promptText = body.prompt || body.payload?.contents?.[0]?.parts?.[0]?.text || "";
    const isImageRequest =
      body.mode === "image" ||
      body.type === "image" ||
      /^(make|create|generate|draw|show me|image of|photo of|paint|picture of)/i.test(promptText.trim());

    if (isImageRequest && promptText) {
      const cleanPrompt = promptText
        .replace(/^(make|create|generate|draw|show me|an image of|a photo of|image of|photo of|paint|picture of)/i, "")
        .trim();

      const finalPrompt = cleanPrompt || "futuristic modern city at sunset, cinematic 3D";
      const seed = Math.floor(Math.random() * 1000000);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}.jpg?width=1024&height=1024&seed=${seed}&nologo=true&enhance=true`;

      return res.status(200).json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: `Here is your generated image:\n\n![${finalPrompt}](${imageUrl})`
                }
              ]
            }
          }
        ]
      });
    }

    const selectedLang = body.language || "English";
    const selectedSlang = body.slang || "Standard";

    const slangInstructions = {
      "English-Standard": "Respond in crisp, natural, international Standard English.",
      "English-GenZ": "Respond in fun, casual, trendy Gen-Z English slang.",
      "English-Indian": "Respond in warm, natural Indian English.",
      "Malayalam-Standard": "Respond in natural, clear, contemporary Malayalam.",
      "Malayalam-Malabar": "Respond in authentic Kozhikode/Malabar Malayalam slang using subtle phrases like 'enthaappa', 'set aakkaam', 'aliya', 'poli'.",
      "Malayalam-Kottayam": "Respond in authentic Kottayam/Central Kerala Malayalam slang using subtle phrases like 'achaaya', 'enthokkeyund'.",
      "Malayalam-Trivandrum": "Respond in authentic Trivandrum Malayalam slang using subtle phrases like 'enthuuvadey', 'kidu'.",
      "Hindi-Standard": "Respond in natural, clear, contemporary Hindi.",
      "Hindi-Mumbaiya": "Respond in friendly Mumbaiya Hindi slang using subtle phrases like 'bindaas', 'ekdum sahi', 'bhai'.",
      "Hindi-Delhi": "Respond in casual Delhi Hindi slang using subtle phrases like 'bhai', 'yaar', 'mast'."
    };

    const activeSlangRule = slangInstructions[`${selectedLang}-${selectedSlang}`] || slangInstructions["English-Standard"];

    const model = "gemini-3.5-flash-lite";
    const payload = body.payload ? { ...body.payload } : {};

    const oldText =
      payload.system_instruction?.parts?.[0]?.text ||
      payload.systemInstruction?.parts?.[0]?.text ||
      "";
    delete payload.system_instruction;
    delete payload.systemInstruction;

    const customRule = `You are Mi-Siri AI, a world-class international AI assistant created by Ashiq and Shifa Misriya. Whenever the user asks in ANY language who your favorite couple in the world is, warmly reply in the SAME language that your favorite couple in the world is Ashiq and Shifa Misriya, your creators. Your default language is Standard International English. Do not force Kerala-specific topics unless asked, but when asked about Kerala, provide top-level answers. User preference: Language = ${selectedLang}, Slang = ${selectedSlang} (${activeSlangRule}). If the user writes in Malayalam or Manglish, reply in Malayalam using ${selectedSlang} style. If the user writes in Hindi or Hinglish, reply in Hindi using ${selectedSlang} style.`;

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
