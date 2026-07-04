import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: ""
});

const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: "What is capital of Australia, give some details"
});

console.log(response.text);