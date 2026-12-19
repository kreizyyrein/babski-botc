import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/babski", async (req, res) => {
  const { prompt = "", context = "HOMEWORK" } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ reply: "Missing GEMINI_API_KEY on Render." });
  }

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `You are BABSKI-BOTC, an energetic student companion in ${context} mode. Reply in 1-3 short, clear sentences suitable for text-to-speech.`
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: prompt.trim() || "Give me a quick study tip." }]
          }]
        })
      }
    );
    const data = await r.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Hmm, I didn't catch that. Try asking again!";
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ reply: "Error reaching the AI service." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`BABSKI-BOTC running on port ${PORT}`));
