const { getRoadmapModel } = require('../services/geminiService');

exports.generatePath = async (req, res, next) => {
    try {
        const { goal, skillLevel, timePerDay } = req.body;
        
        if (!goal || !skillLevel || !timePerDay) {
            return res.status(400).json({ error: 'Missing required fields: goal, skillLevel, timePerDay' });
        }

        const prompt = `
            You are an expert AI learning mentor. Create a personalized learning roadmap for a user.
            Goal: ${goal}
            Current Skill Level: ${skillLevel}
            Time Available Per Day: ${timePerDay}

            Provide a structured JSON response containing:
            1. "roadmapTitle": A short title for the plan.
            2. "estimatedWeeks": Estimated time to complete.
            3. "modules": An array of learning modules. Each module should have:
               - "week": Week number.
               - "title": Module title.
               - "description": Brief description.
               - "tasks": An array of strings representing daily tasks.
               - "resources": An array of 2-3 recommended resources (e.g., free courses, YouTube videos, articles). Each resource must have:
                 - "title": The title of the resource.
                 - "type": "Video" | "Course" | "Article"
                 - "link": A relevant search URL (e.g., "https://www.youtube.com/results?search_query=...")

            Respond ONLY with the raw JSON. Do not include markdown formatting like \`\`\`json.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        
        const roadmapData = JSON.parse(response.text());
        res.status(200).json(roadmapData);
    } catch (error) {
        next(error);
    }
};

exports.adaptPath = async (req, res, next) => {
    try {
        const { currentRoadmap, performance } = req.body;

        if (!currentRoadmap || !performance) {
            return res.status(400).json({ error: 'Missing required fields: currentRoadmap, performance' });
        }

        let adaptationInstruction = "";
        if (performance === "fast") {
            adaptationInstruction = "The user is completing tasks very quickly. Please adjust the remaining modules in this roadmap to increase the difficulty, depth, and volume of the topics.";
        } else if (performance === "skipped") {
            adaptationInstruction = "The user is skipping tasks and finding the pace too demanding. Please adjust the remaining modules to significantly reduce the workload, break down concepts into smaller steps, and provide simpler foundational tasks.";
        } else {
            return res.status(200).json(currentRoadmap);
        }

        const prompt = `
            You are an expert AI learning mentor. 
            Here is the user's current learning roadmap:
            ${JSON.stringify(currentRoadmap)}

            Feedback: ${adaptationInstruction}

            Provide an updated structured JSON response with the EXACT same schema, including the "resources" array for each module.
            Ensure the JSON is raw without markdown backticks.
        `;

        const model = getRoadmapModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        
        const updatedRoadmapData = JSON.parse(response.text());
        res.status(200).json(updatedRoadmapData);
    } catch (error) {
        next(error);
    }
};
