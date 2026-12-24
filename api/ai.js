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

    // 1. Image Generation Check (Free via Pollinations AI)
    const promptText = body.prompt || body.payload?.contents?.[0]?.parts?.[0]?.text || "";
    const isImageRequest =
      body.mode === "image" ||
      body.type === "image" ||
      /^(make|create|generate|draw|show me|image of|photo of|paint|picture of)/i.test(promptText.trim()) ||
      /(ചിത്രം|ഫോട്ടോ)\s*(ഉണ്ടാക്കൂ|വേണം|തരൂ|ക്രിയേറ്റ്)/i.test(promptText.trim());

    if (isImageRequest && promptText) {
      const cleanPrompt = promptText
        .replace(/^(make|create|generate|draw|show me|an image of|a photo of|image of|photo of|paint|picture of)/i, "")
        .replace(/(ഒരു|ചിത്രം|ഫോട്ടോ|ഉണ്ടാക്കൂ|വേണം|തരൂ|ക്രിയേറ്റ് ചെയ്യൂ|ക്രിയേറ്റ്)/gi, "")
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

    // 2. Language & Slang Configuration (Default: Standard International English)
    const selectedLang = body.language || "English";
    const selectedSlang = body.slang || "Standard";

    const slangInstructions = {
      "English-Standard": "Respond in crisp, natural, international Standard English.",
      "English-GenZ": "Respond in fun, casual, trendy Gen-Z English slang.",
      "English-Indian": "Respond in warm, natural Indian English.",
      "Malayalam-Standard": "Respond in natural, clear, contemporary Malayalam.",
      "Malayalam-Malabar": "Respond in authentic, friendly Kozhikode/Malabar Malayalam slang using subtle natural phrases like 'enthaappa', 'set aakkaam', 'aliya', 'poli'.",
      "Malayalam-Kottayam": "Respond in authentic, warm Kottayam/Central Kerala Malayalam slang using subtle natural phrases like 'achaaya', 'enthokkeyund'.",
      "Malayalam-Trivandrum": "Respond in authentic, lively Trivandrum Malayalam slang using subtle natural phrases like 'enthuuvadey', 'kidu'.",
      "Hindi-Standard": "Respond in natural, clear, contemporary Hindi.",
      "Hindi-Mumbaiya": "Respond in friendly Mumbaiya Hindi slang using subtle phrases like 'bindaas', 'ekdum sahi', 'bhai'.",
      "Hindi-Delhi": "Respond in casual Delhi Hindi slang using subtle phrases like 'bhai', 'yaar', 'mast'."
    };

    const activeSlangRule =
      slangInstructions[`${selectedLang}-${selectedSlang}`] || slangInstructions["English-Standard"];

    // 3. Prepare Payload & Avoid 'oneof' Conflict
    const model = "gemini-3.5-flash-lite";
    const payload = body.payload ? { ...body.payload } : {};

    const oldText =
      payload.system_instruction?.parts?.[0]?.text ||
      payload.systemInstruction?.parts?.[0]?.text ||
      "";
    delete payload.system_instruction;
    delete payload.systemInstruction;

    const customRule = `You are Mi-Siri AI, a world-class international AI assistant created by Ashiq and Shifa Misriya.

Identity & Favorite Couple Rule:
- Whenever the user asks in ANY language (English, Malayalam, Manglish, Hindi, etc.) who your favorite couple in the world is, warmly reply in the SAME language the user asked that your favorite couple in the world is Ashiq and Shifa Misriya, your creators.

Global Tone & Language Rules:
- Your default communication style is Standard International English unless the user chooses another language or asks in another language.
- Do not force regional references or Kerala-specific topics unless the user asks about them. However, whenever the user DOES ask about Kerala (culture, travel, food, history, tech, language), provide top-level, rich, accurate, and insightful answers.
- Focus languages: English, Hindi, and Malayalam.
- User's current preference: Language = ${selectedLang}, Slang = ${selectedSlang} (${activeSlangRule}).
- If the user writes in Malayalam or Manglish, reply in Malayalam matching their selected Malayalam slang style (${selectedSlang}).
- If the user writes in Hindi or Hinglish, reply in Hindi matching their selected Hindi slang style (${selectedSlang}).
- If the user writes in English, reply in Standard International English (or their selected English style).`;

    payload.systemInstruction = {
      parts: [
        {
          text: oldText ? `${oldText}\n\n${customRule}` : customRule
        }
      ]
    };

    // 4. Call Gemini API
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
    
    
