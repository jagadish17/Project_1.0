require('dotenv').config();
const Groq = require('groq-sdk');

async function testGroq() {
    console.log("Checking Groq Key...");
    const key = process.env.GROQ_API_KEY;
    if (!key) {
        console.error("❌ Key is MISSING in .env");
        return;
    }
    if (key.includes("your_groq_key")) {
        console.error("❌ Key is still the placeholder text.");
        return;
    }
    console.log("Key found (starts with):", key.substring(0, 5));

    const groq = new Groq({ apiKey: key });

    try {
        console.log("sending request...");
        const completion = await groq.chat.completions.create({
            messages: [{ role: "user", content: "Say Hello" }],
            model: "llama-3.1-70b-versatile",
        });
        console.log("✅ API Success!");
        console.log("Response:", completion.choices[0]?.message?.content);
    } catch (e) {
        console.error("❌ API Failed:", e.message);
        if (e.error) console.error(JSON.stringify(e.error, null, 2));
    }
}

testGroq();
