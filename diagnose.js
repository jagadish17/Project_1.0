require('dotenv').config();
const config = require('./src/config');
const axios = require('axios');

async function test() {
    console.log("--- CONFIG CHECK ---");
    console.log("EMAIL_USER:", config.EMAIL_USER ? "OK" : "MISSING");
    console.log("EMAIL_PASS:", config.EMAIL_PASS ? "OK (Hidden)" : "MISSING");
    console.log("EMAIL_TO:", config.EMAIL_TO ? "OK" : "MISSING");
    console.log("GEMINI_API_KEY:", config.GEMINI_API_KEY ? "OK (Hidden)" : "MISSING");

    if (!config.GEMINI_API_KEY) {
        console.error("CRITICAL: GEMINI_API_KEY is missing. AI generation will fail.");
        return;
    }

    console.log("\n--- API CONNECTIVITY CHECK ---");
    try {
        // Simple pixel connectivity check or just a dummy generate
        console.log("Testing Gemini API connection...");
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${config.GEMINI_API_KEY}`;
        const payload = {
            contents: [{ parts: [{ text: "Say 'Hello'" }] }]
        };
        const res = await axios.post(url, payload);
        console.log("API Response:", res.status, res.statusText);
        console.log("Content Generation: SUCCESS");
    } catch (err) {
        console.error("API Failed:", err.message);
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", JSON.stringify(err.response.data));
        }
    }
}

test();
