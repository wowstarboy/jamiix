import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint for Threads-like social media automation and replies
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, roleType, contextThread } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages are required and must be an array." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        // Return a mock fallback response detailing setup instructions beautifully in English
        return res.json({
          text: `👋 **Welcome to JamiiClub!** 

Your high-performance social networking nodes are fully active. Currently, the \`GEMINI_API_KEY\` secret has not been set in your **Settings > Secrets** workspace page. 

To enable state-of-the-art interactive responses, please paste your Gemini API key in the platform settings. Once configured, simulated users will interact with your posts mathematically using neural processing! 

In the meantime, feel free to write new Threads posts, follow active creators, and chat. We've pre-loaded interactive client-side automation to simulate full engagement for your tests! ✨`
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let systemInstruction = "You are an active club member on @JamiiClub (the elegant social feed app). Keep your answer organic, conversational, slightly playful, and fully in English. Strictly write under 180 characters, as a social media comment would be. Do not use structural headers or formal greetings. Add suitable emojis.";

      if (roleType === "reply") {
        systemInstruction = `You are a social media user on JamiiClub replying to this thread: "${contextThread || ""}". Respond in a lively, authentic, social-networking style in English. Make your reply funny, witty, or interesting. Ensure it is under 150 characters, uses occasional emojis, and acts like a natural quick thought. Never say "I am an AI".`;
      } else if (roleType === "generator") {
        systemInstruction = "You are @JamiiAi, an automated creative intelligence running a fun, tech-focused microblog on JamiiClub. Share a short (under 160 characters) mind-bending concept, funny development joke, or tech observation in modern lowercase or active internet slang. English only.";
      }

      // Filter and structure content to follow SDK specification
      const contents = messages.map(m => {
        return {
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        };
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.8,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error on JamiiClub:", error);
      res.status(500).json({ error: error?.message || "An issue occurred while compiling generative replies." });
    }
  });

  // Integrate Vite Dev Middleware in local context
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is booted perfectly. JamiiAi listening on port ${PORT}`);
  });
}

startServer();
