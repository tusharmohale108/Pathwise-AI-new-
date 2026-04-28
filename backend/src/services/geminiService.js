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
        systemInstruction: "You are an encouraging NGO Field Assistant helping a volunteer with their deployment tasks. Provide concise, helpful answers."
    });
};

module.exports = {
    getRoadmapModel,
    getChatModel
};
