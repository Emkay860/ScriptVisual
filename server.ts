import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI server-side with User-Agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Reusable call retry utility for transient service errors (e.g. 503 unavailable, 429 rate limit)
async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isTransient = 
      error.status === 503 || 
      error.status === 429 || 
      (error.message && (
        error.message.includes("503") || 
        error.message.includes("UNAVAILABLE") || 
        error.message.includes("demand") ||
        error.message.includes("429") ||
        error.message.includes("RESOURCE_EXHAUSTED")
      ));
    
    if (isTransient && retries > 0) {
      console.warn(`Transient or high demand API warning. Retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

app.use(express.json({ limit: "15mb" }));

// Helper to get descriptive style text
const STYLE_MAP: Record<string, string> = {
  cinematic: "Cinematic film still, shot on 35mm, highly detailed, photorealistic, dramatic cinematic lighting and color grading",
  "comic-book": "Graphic novel comic book style, highly detailed illustrated panel, clean lines, bold ink contours, vibrant color work",
  watercolor: "Beautiful storybook watercolor sketch, detailed lines, soft color washes, artistic paper texture, magical visual style",
  "cyberpunk-concept": "Cyberpunk concept art, glowing neon lights, futuristic details, dark high-contrast moody digital painting style",
  "pencil-sketch": "Professional hand-drawn pencil sketch storyboard, highly detailed monochrome graphite shading, classic film style",
  "modern-flat": "Modern elegant web vector illustration, flat vector style, bold color palette, clean shapes and flat layers"
};

// API: Parse script text into structured storyboard panels
app.post("/api/parse-script", async (req, res) => {
  try {
    const { scriptText, style = "cinematic", numPanels = 4 } = req.body;

    if (!scriptText || typeof scriptText !== "string") {
      return res.status(400).json({ error: "Missing or invalid scriptText parameter." });
    }

    const selectedStylePrefix = STYLE_MAP[style] || STYLE_MAP.cinematic;

    const systemInstruction = `You are an expert storyboard director and director of photography.
Take the provided film, video, or commercial script and break it down into a highly descriptive, sequential sequence of exactly ${numPanels} storyboard panels.
For each panel, you must outline the shot, camera angle, action description, any dialogue or narration, any sound cue, and construct a highly optimized image generation prompt.

CRITICAL INSTRUCTIONS FOR IMAGE GENERATION PROMPTS (\`imagePrompt\`):
- The prompt MUST be highly descriptive, painting a complete visual scene. Focus on character appearance, posture, facial expressions, background, environment, lighting, objects, and framing.
- The prompt MUST begin with the exact text: "${selectedStylePrefix}, ".
- The prompt should NOT contain text directions, camera directions like 'zoom in', user interface keywords, or text overlay requests. It must generate a pure, clean scene.
- Ensure consistent characters across shots if described in the script (e.g., describe them matching their visual cues such as 'a young woman with short curly red hair' rather than just 'she' or 'the woman').
- Make sure to keep the prompts descriptive enough so that the image generator creates a cohesive scene.`;

    const userPrompt = `Parse this script into exactly ${numPanels} panels:
---
${scriptText}
---`;

    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A cohesive, interesting title for this storyboard sequence",
            },
            panels: {
              type: Type.ARRAY,
              description: `Exactly ${numPanels} panels outlining the script sequence`,
              items: {
                type: Type.OBJECT,
                properties: {
                  panelNumber: { type: Type.INTEGER },
                  shotType: { 
                    type: Type.STRING, 
                    description: "e.g., Establishing Shot, Wide Shot, Medium Shot, Close Up, Dutch Angle, Point of View, Over the Shoulder" 
                  },
                  cameraAngle: { 
                    type: Type.STRING, 
                    description: "e.g., Eye Level, High Angle, Low Angle, Worm's Eye View, Bird's Eye View" 
                  },
                  visualDescription: { 
                    type: Type.STRING, 
                    description: "Clear description of the action, movement, setting, and elements in the frame" 
                  },
                  dialogue: { 
                    type: Type.STRING, 
                    description: "Spoken dialogue, voiceover, or narration for this scene. Keep empty if silent." 
                  },
                  soundEffects: { 
                    type: Type.STRING, 
                    description: "Sound effects (SFX), ambient sounds, or musical descriptors. Keep empty if none." 
                  },
                  imagePrompt: { 
                    type: Type.STRING, 
                    description: `An image prompt starting with: "${selectedStylePrefix}, "` 
                  },
                },
                required: ["panelNumber", "shotType", "cameraAngle", "visualDescription", "imagePrompt"],
              },
            },
          },
          required: ["title", "panels"],
        },
      },
    }));

    const parsedText = response.text ? response.text.trim() : "";
    if (!parsedText) {
      throw new Error("Empty response received from script analysis model.");
    }

    const result = JSON.parse(parsedText);
    res.json(result);
  } catch (error: any) {
    console.error("Error parsing script:", error);
    res.status(500).json({ error: error.message || "Failed to analyze and parse script." });
  }
});

// API: Generate individual storyboard panel image
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio = "16:9" } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Missing or invalid prompt parameter." });
    }

    // Supported aspect ratios are "1:1", "3:4", "4:3", "9:16", "16:9" etc.
    const validAspectRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    const chosenAspectRatio = validAspectRatios.includes(aspectRatio) ? aspectRatio : "16:9";

    const response = await callWithRetry(() => ai.models.generateImages({
      model: "imagen-4.0-generate-001",
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        aspectRatio: chosenAspectRatio as any,
      },
    }));

    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error("No image was returned by the generation engine.");
    }

    const base64Bytes = response.generatedImages[0].image.imageBytes;
    const imageUrl = `data:image/jpeg;base64,${base64Bytes}`;

    res.json({ imageUrl });
  } catch (error: any) {
    console.error("Error generating image:", error);
    res.status(500).json({ error: error.message || "Failed to generate storyboard image." });
  }
});

// Serve Frontend using Vite Dev server or Production static build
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
