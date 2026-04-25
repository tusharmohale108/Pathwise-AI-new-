const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not set in the environment.");
}
const genAI = new GoogleGenerativeAI(apiKey);

const getRoadmapModel = () => {
    return genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: { responseMimeType: "application/json" }
    });
};

const getChatModel = () => {
    return genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: "You are an encouraging and knowledgeable AI mentor helping a student with their learning goals. Provide concise, helpful answers."
    });
};

module.exports = {
    getRoadmapModel,
    getChatModel
};
