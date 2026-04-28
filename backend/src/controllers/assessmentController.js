const { getRoadmapModel } = require('../services/geminiService');

const extractJson = (text) => {
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    return JSON.parse(match ? match[1] : text.trim());
};

exports.generateQuiz = async (req, res, next) => {
    try {
        const { goal } = req.body;
        if (!goal) return res.status(400).json({ error: 'Missing goal' });

        const prompt = `
            Generate a 3-question multiple-choice technical quiz to assess a user's current knowledge level for the goal: "${goal}".
            The questions should range from basic to intermediate.
            Provide a raw JSON array of objects. Each object must have:
            - "id": a unique number
            - "question": The question text
            - "options": An array of 4 possible answers
            - "correctAnswer": The exact string of the correct option

            Do not wrap the JSON in markdown backticks.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const rawText = await result.response.text();
        
        const quizData = extractJson(rawText);
        res.status(200).json(quizData);
    } catch (error) {
        next(error);
    }
};

exports.evaluateAndGenerateRoadmap = async (req, res, next) => {
    try {
        const { goal, answers, timePerDay } = req.body;
        
        if (!goal || !answers || !timePerDay) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const prompt = `
            You are an expert AI mentor. The user wants to learn: "${goal}".
            They have ${timePerDay} available per day.
            
            They took a preliminary quiz. Here are their questions and submitted answers:
            ${JSON.stringify(answers)}

            Analyze their answers to detect specific weak areas and knowledge gaps.
            Then, generate a highly targeted learning roadmap that focuses on fixing these specific weaknesses.

            Provide a structured raw JSON response containing:
            1. "roadmapTitle": A short title for the plan.
            2. "estimatedWeeks": Estimated time to complete.
            3. "skillGapReport": A 2-3 sentence summary of what their weaknesses are and how this roadmap fixes them.
            4. "modules": An array of learning modules. Each module should have:
               - "week": Week number.
               - "title": Module title.
               - "description": Brief description.
               - "tasks": An array of strings representing daily tasks.
               - "resources": An array of 2-3 recommended resources (e.g., free courses, YouTube videos, articles). Each resource must have:
                 - "title": The title of the resource.
                 - "type": "Video" | "Course" | "Article"
                 - "link": A relevant search URL

            Respond ONLY with the raw JSON. Do not include markdown formatting like \`\`\`json.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const rawText = await result.response.text();
        
        const roadmapData = extractJson(rawText);
        res.status(200).json(roadmapData);
    } catch (error) {
        next(error);
    }
};

exports.generatePracticeProblem = async (req, res, next) => {
    try {
        const { moduleContext } = req.body;
        if (!moduleContext) return res.status(400).json({ error: 'Missing module context' });

        const prompt = `
            The user just completed a learning phase with the following details:
            ${JSON.stringify(moduleContext)}

            Generate a 3-question multiple-choice quiz to test if they actually learned the material in this phase.
            Provide a raw JSON array of objects. Each object must contain:
            - "id": a unique string or number
            - "question": The scenario/problem statement
            - "options": An array of 4 possible answers
            - "correctAnswer": The exact string of the correct option
            - "explanation": A brief explanation of why it is correct.

            Respond ONLY with the raw JSON array. Do not include markdown formatting like \`\`\`json.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const rawText = await result.response.text();
        
        const problemData = extractJson(rawText);
        res.status(200).json(problemData);
    } catch (error) {
        console.error("Checkpoint generation error:", error);
        next(error);
    }
};
