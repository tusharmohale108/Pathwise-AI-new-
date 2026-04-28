const errorHandler = (err, req, res, next) => {
    console.error('API Error:', err.message || err);
    
    // Check for Gemini API specific errors
    const errMsg = err.message || '';
    if (errMsg.includes('503') || errMsg.includes('high demand')) {
        return res.status(503).json({
            success: false,
            error: 'AI service is temporarily busy. Please wait a few seconds and try again.'
        });
    }
    if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
            success: false,
            error: 'API rate limit reached. Please wait a minute and try again.'
        });
    }
    
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal Server Error',
        details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
};

module.exports = errorHandler;
