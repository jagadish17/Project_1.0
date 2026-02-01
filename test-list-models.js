require('dotenv').config();
const axios = require('axios');

async function listModels() {
    console.log("Listing models with key ending in...", process.env.GEMINI_API_KEY.slice(-4));

    // Try v1beta
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;

    try {
        const response = await axios.get(url);
        console.log("✅ API KEY IS VALID. Available models:");
        response.data.models.forEach(m => {
            console.log(` - ${m.name}`);
        });
    } catch (error) {
        console.log("\n❌ API KEY CHECK FAILED");
        if (error.response) {
            console.log("Status:", error.response.status);
            console.log("Data:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.log("Error:", error.message);
        }
    }
}

listModels();
