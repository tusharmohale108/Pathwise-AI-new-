const { getChatModel } = require('../services/geminiService');

exports.chat = async (req, res, next) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Missing message content' });
        }

        const formattedHistory = (history || []).map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: msg.parts.map(p => ({ text: p.text }))
        }));

        const model = getChatModel();
        const chat = model.startChat({
            history: formattedHistory
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        
        res.status(200).json({ response: response.text() });
    } catch (error) {
        next(error);
    }
};
