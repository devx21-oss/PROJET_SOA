const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini
// Note: In production, rely on process.env.GOOGLE_API_KEY
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const chatWithBot = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ message: "Message required" });
        }

        // Updated model to gemini-1.5-flash as gemini-pro might be deprecated or not found in v1beta
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Context for the roleplay
        const context = `
      Tu es l'assistant virtuel de "StepLux", un site de vente de chaussures premium.
      Ton ton est professionnel, amical et serviable.
      Tu dois aider les utilisateurs à trouver des chaussures, suivre leurs commandes, ou répondre à des questions générales.
      Ne réponds pas aux questions qui n'ont rien à voir avec les chaussures, le mode ou le site.
      Essaie de faire des réponses courtes et concises.
      User message: ${message}
    `;

        const result = await model.generateContent(context);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });
    } catch (error) {
        console.error("Gemini Error:", error);
        res.status(500).json({ message: "Erreur avec l'IA" });
    }
};

module.exports = { chatWithBot };
