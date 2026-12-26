require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function testGemini() {
  try {
    console.log("Connecting to Gemini...");

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      contents:
        "You are Twiggy Genie. Introduce yourself in one friendly sentence.",
    });

    console.log("\nGemini response:");
    console.log(response.text);
  } catch (error) {
    console.error("\nGemini Error:");
    console.error(error.message);
  }
}

testGemini();
