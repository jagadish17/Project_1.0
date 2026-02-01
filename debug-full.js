const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.GEMINI_API_KEY;

console.log("---------------------------------------------------");
console.log("DEBUGGING GEMINI API CONNECTION");
console.log("API Key loaded: ", API_KEY ? "YES (" + API_KEY.substring(0, 5) + "...)" : "NO");
console.log("---------------------------------------------------");

async function checkRest() {
    console.log("\n[TEST 1] REST API (Axios) - v1beta - models/gemini-1.5-flash");
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
        const res = await axios.post(url, { contents: [{ parts: [{ text: "Hello from REST" }] }] });
        console.log("✅ SUCCESS (REST):", res.data.candidates[0].content.parts[0].text.trim());
        return true;
    } catch (e) {
        console.log(`❌ FAILED (REST): ${e.message}`);
        if (e.response) console.log(`   Status: ${e.response.status} ${e.response.statusText}`);
        return false;
    }
}

async function checkSDK(modelName) {
    console.log(`\n[TEST SDK] Model: "${modelName}"`);
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello from SDK");
        console.log("✅ SUCCESS (SDK):", result.response.text().trim());
        return true;
    } catch (e) {
        console.log(`❌ FAILED (SDK): ${e.message}`);
        // Log deep details if available
        if (e.response) console.log("   SDK Response Error:", JSON.stringify(e.response, null, 2));
        return false;
    }
}

async function run() {
    // 1. Check direct REST first (closest to metal)
    const restSuccess = await checkRest();

    // 2. Try SDK with standard name
    await checkSDK("gemini-1.5-flash");

    // 3. Try SDK with prefix
    await checkSDK("models/gemini-1.5-flash");

    // 4. Try Legacy
    await checkSDK("gemini-pro");
}

run();
