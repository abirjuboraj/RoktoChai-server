import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey } from "../config/env.js";


export const chatRouter = Router();

const env = getGeminiApiKey()
const ai = new GoogleGenAI({apiKey: env.Gemini_ApiKey});


chatRouter.get("/", asyncHandler(async(req, res) => {
    const stream = await ai.interactions.create({
  model: env.Gemini_AiModel,
  input: "what color is space?",
  stream: true,
}); 

for await (const event of stream) {
  if (
    "delta" in event &&
    "text" in event.delta &&
    typeof event.delta.text === "string"
  ) {
    res.write(event.delta.text);
  }
}

res.end();
// console.log(interaction.output_text);
   
}))