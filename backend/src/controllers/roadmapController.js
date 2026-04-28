const { getRoadmapModel } = require('../services/geminiService');

const extractJson = (text) => {
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    return JSON.parse(match ? match[1] : text.trim());
};

exports.generatePath = async (req, res, next) => {
    try {
        const { goal, skillLevel, timePerDay } = req.body;
        
        if (!goal || !skillLevel || !timePerDay) {
            return res.status(400).json({ error: 'Missing required fields: goal, skillLevel, timePerDay' });
        }

        const prompt = `
            You are an expert AI NGO Coordinator. Create a rapid training and deployment roadmap for a volunteer.
            Urgent Task: ${goal}
            Current Skill Level: ${skillLevel}
            Time Available Per Day: ${timePerDay}

            Provide a structured JSON response containing:
            1. "roadmapTitle": A short title for the plan.
            2. "estimatedWeeks": Estimated time to complete.
            3. "modules": An array of deployment preparation phases. Each phase should have:
               - "week": Week number (can be day number if it's rapid).
               - "title": Phase title.
               - "description": Brief description of what they will do.
               - "tasks": An array of strings representing specific daily tasks.
               - "resources": An array of 2-3 recommended resources to upskill them (e.g., free short courses, YouTube videos, manuals). Each resource must have:
                 - "title": The title of the resource.
                 - "type": "Video" | "Manual" | "Article"
                 - "link": A relevant search URL

            Respond ONLY with the raw JSON. Do not include any markdown formatting like \`\`\`json.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const rawText = await result.response.text();
        
        const roadmapData = extractJson(rawText);
        res.status(200).json(roadmapData);
    } catch (error) {
        console.error("Roadmap generation error:", error);
        next(error);
    }
};

exports.adaptPath = async (req, res, next) => {
    try {
        const { currentRoadmap, performance } = req.body;

        if (!currentRoadmap || !performance) {
            return res.status(400).json({ error: 'Missing required fields: currentRoadmap, performance' });
        }

        const instruction = performance === 'fast' 
            ? "The volunteer is completing tasks very quickly. Condense the remaining phases and add more advanced field responsibilities." 
            : "The volunteer is struggling with the current tasks. Break down the upcoming phases into smaller, simpler steps and add more foundational training resources.";

        const prompt = `
            You are an expert AI NGO Coordinator. The volunteer is currently following this deployment roadmap:
            ${JSON.stringify(currentRoadmap)}

            ${instruction}

            Provide the updated roadmap in the exact same structured JSON format as the original.
            Respond ONLY with the raw JSON. Do not include markdown formatting.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const rawText = await result.response.text();
        
        const updatedRoadmapData = extractJson(rawText);
        res.status(200).json(updatedRoadmapData);
    } catch (error) {
        console.error("Roadmap adapt error:", error);
        next(error);
    }
};
