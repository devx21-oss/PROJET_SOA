require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

async function listModels() {
    try {
        // For listing models, we don't need a specific model instance usually, 
        // but the SDK structure is a bit different. content generation is model-bound.
        // Actually the SDK doesn't expose listModels directly on genAI instance easily in all versions.
        // Let's try to just use a known stable one 'gemini-pro' (which failed) or check docs if I could.
        // Actually, let's try 'gemini-1.5-flash-001'

        // Attempting to generate content with a likely candidate to see if it works
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });
        const result = await model.generateContent("Hello");
        console.log("Success with gemini-1.5-flash-001");
        console.log(result.response.text());
    } catch (error) {
        console.error("Error with gemini-1.5-flash-001:", error.message);

        try {
            const model2 = genAI.getGenerativeModel({ model: "gemini-pro" });
            const result2 = await model2.generateContent("Hello");
            console.log("Success with gemini-pro");
        } catch (err2) {
            console.error("Error with gemini-pro:", err2.message);
        }
    }
}

listModels();
