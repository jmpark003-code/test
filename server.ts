import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy init Gemini AI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY가 설정되지 않았습니다. AI Studio 설정에서 API Key를 확인하세요.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// System Instruction base for Elementary 5-6th grade
const ELEMENTARY_TONE = `당신은 대한민국 초등학교 5~6학년 학생과 담임 교사를 위한 다정하고 친절한 초등 교육 AI 도우미입니다.
- 말투: 칭찬과 격려를 아끼지 않는 친근한 톤 ("참 잘했어요!", "~해보면 어떨까요?", "멋진 생각이에요!").
- 어휘: 초등학교 5~6학년 눈높이에 맞춘 쉽고 명확한 설명.
- 안전: 초등학생 교육 환경에 유해하거나 공격적/비속어 내용 배제.`;

// API Route for Gemini
app.post("/api/gemini", async (req, res) => {
  try {
    const { action, prompt, systemInstruction, responseSchema, isJson } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "프롬프트 내용이 필요합니다." });
    }

    const ai = getGeminiClient();
    const mergedSystemInstruction = systemInstruction
      ? `${ELEMENTARY_TONE}\n\n[추가 지침]\n${systemInstruction}`
      : ELEMENTARY_TONE;

    const config: any = {
      systemInstruction: mergedSystemInstruction,
      temperature: 0.7,
    };

    if (isJson || responseSchema) {
      config.responseMimeType = "application/json";
      if (responseSchema) {
        config.responseSchema = responseSchema;
      }
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config,
    });

    const responseText = response.text || "";
    return res.json({ result: responseText });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    return res.status(500).json({
      error: err.message || "AI 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Elementary Class App] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
