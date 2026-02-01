require('dotenv').config();
const axios = require('axios');

const MODELS_TO_TEST = [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-pro',
    'gemini-1.0-pro'
];

async function testAllModels() {
    console.log("Testing API Key:", process.env.GEMINI_API_KEY ? "Found" : "MISSING");

    for (const model of MODELS_TO_TEST) {
        console.log(`\nTesting model: ${model}...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

        try {
            const response = await axios.post(url, {
                contents: [{ parts: [{ text: "Hello" }] }]
            });
            console.log(`✅ SUCCESS with ${model}`);
            console.log("Saving this model to efficient config...");
            return; // We found a winner
        } catch (error) {
            console.log(`❌ FAILED ${model}`);
            if (error.response) {
                console.log(`   Status: ${error.response.status} - ${error.response.statusText}`);
                if (error.response.status === 404) {
                    console.log("   (Model not found or URL invalid)");
                }
            } else {
                console.log(`   Error: ${error.message}`);
            }
        }
    }
    console.log("\n❌ ALL MODELS FAILED. The API Key might be invalid or has no generative language access.");
}

testAllModels();
