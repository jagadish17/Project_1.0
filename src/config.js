require('dotenv').config();
const path = require('path');
const fs = require('fs');

module.exports = {
    // Project Paths
    DATA_DIR: path.join(__dirname, '../data'),

    // Email Config
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASS: process.env.EMAIL_PASS,
    EMAIL_TO: process.env.EMAIL_TO || process.env.EMAIL_USER,

    // LinkedIn Config
    LINKEDIN_USER: process.env.LINKEDIN_USER,
    LINKEDIN_PASS: process.env.LINKEDIN_PASS,

    // AI Config
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    AI_MODEL: process.env.AI_MODEL || 'llama-3.1-8b-instant',
    CUSTOM_PROMPT: fs.existsSync(path.join(__dirname, '../data/system_prompt.txt'))
        ? fs.readFileSync(path.join(__dirname, '../data/system_prompt.txt'), 'utf-8')
        : process.env.CUSTOM_PROMPT,
    NICHE: process.env.NICHE || 'QA Automation',
    TONE: process.env.TONE || 'Professional',

    // Application Settings
    CHECK_INTERVAL_MS: 5 * 60 * 1000,
    MAX_WAIT_TIME_MS: 12 * 60 * 60 * 1000,
};
