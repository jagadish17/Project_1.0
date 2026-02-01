const config = require('./config');
const ai = require('./ai-generator');
const email = require('./email-client');
const linkedin = require('./linkedin-bot');
const fs = require('fs');
const path = require('path');

const HISTORY_FILE = path.join(__dirname, '../data/history.json');

function ensureDataDir() {
    const dir = path.join(__dirname, '../data');
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

function hasRunToday() {
    if (!fs.existsSync(HISTORY_FILE)) return false;
    try {
        const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
        const today = new Date().toISOString().split('T')[0];
        return history.some(run => run.date === today && run.status === 'SUCCESS');
    } catch (e) {
        return false;
    }
}

function updateHistory(status, content = '', error = '') {
    ensureDataDir();
    let history = [];
    if (fs.existsSync(HISTORY_FILE)) {
        try {
            history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
            if (!Array.isArray(history)) history = [];
        } catch (e) {
            history = [];
        }
    }

    const newEntry = {
        timestamp: new Date().toISOString(),
        date: new Date().toISOString().split('T')[0],
        status: status, // 'SUCCESS' or 'FAILED'
        excerpt: content ? content.substring(0, 100) + '...' : '',
        error: error,
        niche: config.NICHE
    };

    history.unshift(newEntry); // Add to top
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history.slice(0, 50), null, 2)); // Keep last 50
}

async function main() {
    console.log(`[${new Date().toLocaleString()}] === PostCraft Execution Started ===`);

    try {
        // 1. Generate Content
        console.log("Step 1: AI Generation initiating...");
        const content = await ai.generateDailyPost();
        console.log(`Step 1 Complete. Content generated: ${content.substring(0, 50)}...`);

        // 2. Send for Approval
        console.log(`Step 2: Sending email to ${config.EMAIL_TO}...`);
        await email.sendApprovalEmail(content);
        console.log("Step 2 Complete. Email dispatched.");

        // 3. Update History
        updateHistory('SUCCESS', content);
        console.log("Final: Automation cycle finished successfully.");

    } catch (error) {
        console.error("Critical Error during execution:", error.message);
        updateHistory('FAILED', '', error.message);
    }
}

main();
