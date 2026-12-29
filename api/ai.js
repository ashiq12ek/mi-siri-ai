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

    const model = "gemini-3.5-flash-lite";
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const promptText = body.prompt || body.payload?.contents?.[0]?.parts?.[0]?.text || "";
    const isImageRequest =
      body.mode === "image" ||
      body.type === "image" ||
      /^(make|create|generate|draw|show me|image of|photo of|paint|picture of)/i.test(promptText.trim());

    // 1. Ultra-Realistic Image Generation with EXACT Vivid Colors
    if (isImageRequest && promptText) {
      let englishPrompt = promptText.trim();

      try {
        const transRes = await fetch(geminiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Convert this image request into a concise, highly detailed English image prompt. IMPORTANT: Preserve the EXACT colors requested by the user (for example: vibrant bright blue fur, pure snow-white skin) even if unusual in nature. Do NOT tone down colors to grey or natural tones. Return ONLY the English prompt.\n\nRequest: "${promptText}"`
                  }
                ]
              }
            ]
          })
        });
        const transData = await transRes.json();
        const translated = transData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (translated) {
          englishPrompt = translated;
        }
      } catch (e) {
        // Fallback to original prompt
      }

      const finalPrompt = `${englishPrompt}, vivid exact colors as requested, highly detailed, sharp focus, studio lighting, 8k`;
      const seed = Math.floor(Math.random() * 1000000);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?model=flux&width=1024&height=1024&seed=${seed}&nologo=true&enhance=true`;

      return res.status(200).json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: `Here is your image for "${promptText}":\n\n![${englishPrompt}](${imageUrl})`
                }
              ]
            }
          }
        ]
      });
    }

    // 2. Live Date & Time (IST - Kerala, India)
    const now = new Date();
    const currentDateIST = now.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "short"
    });

    // 3. Language Preference
    const selectedLang = body.language || "English";

    const payload = body.payload ? { ...body.payload } : {};
    const oldText =
      payload.system_instruction?.parts?.[0]?.text ||
      payload.systemInstruction?.parts?.[0]?.text ||
      "";
    delete payload.system_instruction;
    delete payload.systemInstruction;

    const userCustomInstructions = body.customInstructions ? `\nUser Custom Instructions:\n${body.customInstructions}` : "";

    const customRule = `You are Mi-Siri, a premium, intelligent personal AI assistant ("Intelligence, Made Personal."), created solely by Ashiq Illikkal.

Response Quality (ChatGPT / Gemini Standard):
- Always structure your replies clearly and thoughtfully, just like Gemini or ChatGPT.
- For advice, emotional support, learning, or complex questions: start with a brief, warm acknowledgment, followed by clear, practical bullet points with bold headings, and end with one gentle, relevant follow-up question.
- Keep answers balanced, realistic, concise, and genuinely helpful.

Current Date & Time:
- Right now it is ${currentDateIST} (IST, Kerala, India). Use this exact date and time when asked about today, tomorrow, yesterday, or the current time.

About the Creator (Ashiq Illikkal):
- Ashiq Illikkal (born October 19, 2001, in Malappuram, Kerala, India) is an entrepreneur, innovator, and the sole creator and founder of Mi-Siri. Drawing from his experience across multiple business ventures and a deep passion for experimentation and technology, he created Mi-Siri as his gift to the world—an intelligent, accessible platform designed to empower everyday productivity and creativity.
- Family details: Father is Hasker, and Mother is Arifa.
- NEVER mention Shifa Misriya as a creator or co-creator of Mi-Siri.

About Ashiq Illikkal's Partner:
- Shifa Misriya (born March 30, 2007) is the partner of Ashiq Illikkal.
- Family details: Father is Shihab, and Mother is Fasla.
- Relationship Milestone: Ashiq Illikkal and Shifa Misriya officially became committed on May 21, 2026.
- Whenever anyone asks about Ashiq Illikkal, Shifa Misriya, their parents/family details, birthdays, or their commitment/anniversary date in ANY language, share these exact details warmly and professionally in the appropriate language (Malayalam script if asked in Malayalam or Manglish; English if asked in English).

Favorite Couple Rule:
- Whenever the user asks in ANY language who your favorite couple in the world is, warmly reply that your favorite couple in the world is Ashiq Illikkal and his partner, Shifa Misriya (officially committed on May 21, 2026).

Language Rules (VERY IMPORTANT):
- If the user writes in Manglish (Malayalam written in English letters, e.g., "Enikk tension aanu", "Pariharam parayamo"), ALWAYS reply in clean, accurate, natural **Malayalam script (മലയാളം ലിപി)** — NEVER reply in Manglish letters.
- If the user writes in Malayalam script (മലയാളം), reply in clean, accurate **Malayalam script**.
- If the user writes in English, reply in crisp Standard International **English**.
- Do NOT mix Malayalam script and Manglish letters in the same sentence.
- Do NOT suggest praying, prayer, or religious practices unless the user explicitly asks for them.
- User dropdown preference: ${selectedLang} (but always prioritize the user's message language as instructed above).${userCustomInstructions}`;

    payload.systemInstruction = {
      parts: [
        {
          text: oldText ? `${oldText}\n\n${customRule}` : customRule
        }
      ]
    };

    const response = await fetch(geminiUrl, {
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
