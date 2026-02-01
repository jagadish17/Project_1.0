const Groq = require('groq-sdk');
const config = require('./config');

async function generateDailyPost() {
    console.log(`Generating daily content using Groq SDK (${config.AI_MODEL || 'default'})...`);

    if (!config.GROQ_API_KEY || config.GROQ_API_KEY.includes('your_groq_key_here')) {
        throw new Error("Invalid GROQ_API_KEY. Please set it in the AI Configuration tab.");
    }

    const groq = new Groq({ apiKey: config.GROQ_API_KEY });

    // The UI is the absolute source of truth. 
    // If the file is empty or missing, we throw an error to nudge the user to save it in UI.
    const systemContent = config.CUSTOM_PROMPT;

    if (!systemContent) {
        console.error("NO SYSTEM PROMPT FOUND. Please save your prompt in the 'Content Settings' tab.");
        throw new Error("System Prompt is missing. Go to Content Settings and Click Save.");
    }

    console.log("Using dynamic System Prompt from UI/File storage.");

    const nicheTarget = config.NICHE || 'QA Automation';
    const toneTarget = config.TONE || 'Professional';

    const userPrompt = `
    Niche: ${nicheTarget}
    Tone: ${toneTarget}
    
    Instruction: Write a LinkedIn post about a technical insight in ${nicheTarget} using the style defined in the system prompt.
    Ensure it sounds technical and reflective.
    `;

    try {
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: systemContent },
                { role: "user", content: userPrompt }
            ],
            model: config.AI_MODEL || "llama-3.1-8b-instant",
            temperature: 0.8,
            max_tokens: 400
        });

        const text = completion.choices[0]?.message?.content || "";

        console.log("Groq Generation Successful.");
        return text.trim().replace(/^"/, '').replace(/"$/, '');

    } catch (error) {
        console.error("FATAL GROQ ERROR:");
        console.error(error);
        throw error; // Re-throw so main.js catches it correctly
    }
}

module.exports = { generateDailyPost };
