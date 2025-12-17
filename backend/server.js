import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import axios from "axios";

dotenv.config();

const app = express();

const allowedOrigins = [
  "http://localhost:8081",
  "http://10.54.19.25:8081"
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());

const mongoUri = process.env.MONGODB_URI;
const GOOGLE_API_KEY = process.env.API_KEY;
const PORT = process.env.PORT || 3000;

// MongoDB Connection
mongoose
  .connect(mongoUri)
  .then(() => console.log("✅ MongoDB Atlas connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Helper: AI Response using axios
async function getAIResponse(message, modelName) {
  if (!modelName) throw new Error("Model name is required");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GOOGLE_API_KEY}`;

  const body = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are a helpful legal assistant. Answer this question concisely: ${message}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      candidateCount: 1,
      maxOutputTokens: 500,
    },
  };

  return axios.post(endpoint, body, {
    headers: { "Content-Type": "application/json" },
  });
}

// Proxy Chat Endpoint
app.post("/api/chat", async (req, res) => {
  const { message, model } = req.body;

  if (!GOOGLE_API_KEY)
    return res.status(500).json({ error: "API key not configured on the server." });

  if (!message)
    return res.status(400).json({ error: "Message is required" });

  const validModels = ["gemini-pro", "gemini-1.5-flash"];
  let primaryModel = model && validModels.includes(model) ? model : "gemini-pro";
  let fallbackModel = primaryModel === "gemini-pro" ? "gemini-1.5-flash" : "gemini-pro";

  try {
    let response = await getAIResponse(message, primaryModel);

    if (response.status === 200) {
      const aiResponse = response.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "Sorry, no response from AI.";
      return res.json({ response: aiResponse, model: primaryModel });
    }

    // fallback on failure
    console.warn(`⚠️ Model ${primaryModel} failed (${response.status}), trying fallback...`);
    response = await getAIResponse(message, fallbackModel);

    if (response.status === 200) {
      const aiResponse = response.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "Sorry, no response from AI (fallback).";
      return res.json({ response: aiResponse, model: fallbackModel });
    } else {
      return res.status(response.status).json({ error: `[Fallback] ${response.statusText}` });
    }
  } catch (err) {
    console.error("❌ Chat API Error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
