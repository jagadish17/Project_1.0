const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
require('dotenv').config();

const app = express();
const PORT = 3000;
const promptPath = path.join(__dirname, 'data/system_prompt.txt');

// --- HELPERS ---
const calculateNextRun = (cronExpression) => {
    try {
        const parts = cronExpression.split(' ');
        if (parts.length < 5) return null;

        const m = parseInt(parts[0]);
        const h = parseInt(parts[1]);
        const daysPart = parts[4];

        const activeDays = daysPart === '*' ? [0, 1, 2, 3, 4, 5, 6] : daysPart.split(',').map(Number);

        // Use Asia/Kolkata time
        const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

        for (let i = 0; i < 8; i++) {
            const date = new Date(now);
            date.setDate(now.getDate() + i);
            date.setHours(h, m, 0, 0);

            if (activeDays.includes(date.getDay())) {
                if (date > now) return date.toISOString();
            }
        }
    } catch (e) {
        console.error("Calculation error:", e);
    }
    return null;
};

// Ensure data dir exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'frontend/dist')));

// --- API ROUTES ---

// 1. Get Config (Masked)
app.get('/api/config', (req, res) => {
    try {
        const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
        const config = {};

        envContent.split('\n').forEach(line => {
            const [key, ...values] = line.split('=');
            if (key && values.length > 0) {
                const val = values.join('=').trim();
                const trimmedKey = key.trim();
                if (trimmedKey.includes('KEY') || trimmedKey.includes('PASS') || trimmedKey.includes('SECRET') || trimmedKey.includes('COOKIE')) {
                    config[trimmedKey] = val.length > 5 ? '********' + val.slice(-4) : '********';
                } else {
                    config[trimmedKey] = val;
                }
            }
        });

        // Read multi-line prompt if exists
        if (fs.existsSync(promptPath)) {
            config['CUSTOM_PROMPT'] = fs.readFileSync(promptPath, 'utf-8');
        }

        res.json(config);
    } catch (e) {
        res.status(500).json({ error: 'Failed to read config' });
    }
});

// 2. Update Config
app.post('/api/config', (req, res) => {
    const newConfig = req.body;
    try {
        // Handle multi-line prompt separately
        if (newConfig.CUSTOM_PROMPT !== undefined) {
            fs.writeFileSync(promptPath, newConfig.CUSTOM_PROMPT);
            delete newConfig.CUSTOM_PROMPT;
        }

        let envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
        const lines = envContent.split('\n');

        Object.keys(newConfig).forEach(key => {
            if (newConfig[key] && !newConfig[key].includes('****')) {
                let found = false;
                for (let i = 0; i < lines.length; i++) {
                    if (lines[i].trim().startsWith(key + '=')) {
                        lines[i] = `${key}=${newConfig[key]}`;
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    lines.push(`${key}=${newConfig[key]}`);
                }
            }
        });

        fs.writeFileSync(path.join(__dirname, '.env'), lines.join('\n'));
        res.json({ success: true });
        require('dotenv').config({ override: true });
    } catch (e) {
        res.status(500).json({ error: 'Failed to save config' });
    }
});

// 3. Trigger Automation (FORCE BYPASS)
app.post('/api/run', (req, res) => {
    try {
        console.log("Manual trigger received. Spawning automation process...");

        const automation = spawn('node', ['src/main.js'], {
            stdio: 'inherit',
            shell: true, // Crucial for Windows
            env: { ...process.env, FORCE_RUN: 'true' }
        });

        automation.on('error', (err) => {
            console.error("Failed to spawn automation process:", err);
        });

        automation.on('close', (code) => {
            console.log(`Automation process exited with code ${code}`);
        });

        res.json({ success: true, message: 'Automation triggered successfully' });
    } catch (err) {
        console.error("Error in /api/run endpoint:", err);
        res.status(500).json({ error: 'Failed to start automation process' });
    }
});

// 4. Get Status/Logs
app.get('/api/status', (req, res) => {
    try {
        const logPath = path.join(__dirname, 'data/history.json');
        let history = [];
        if (fs.existsSync(logPath)) {
            const content = fs.readFileSync(logPath, 'utf-8');
            if (content.trim()) {
                history = JSON.parse(content);
            }
        }

        const successRuns = history.filter(run => run.status === 'SUCCESS');
        const lastRun = history.length > 0 ? history[0].timestamp : null;

        res.json({
            lastRun,
            totalPosts: successRuns.length,
            history: history,
            emailTo: process.env.EMAIL_TO || process.env.EMAIL_USER
        });
    } catch (err) {
        console.error("Error reading history:", err);
        res.json({ lastRun: null, totalPosts: 0, history: [] });
    }
});

// --- DYNAMIC CRON SCHEDULER ---
let scheduledTask = null;

const loadSchedule = () => {
    try {
        // Read directly from .env to avoid cache issues
        const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
        const match = envContent.match(/^CRON_EXPRESSION=(.*)$/m);
        return match ? match[1].trim() : '0 9 * * *';
    } catch {
        return '0 9 * * *';
    }
};

const startCron = () => {
    if (scheduledTask) {
        scheduledTask.stop();
        console.log("Stopped existing scheduler.");
    }

    const cronExpression = loadSchedule();
    console.log(`[Scheduler] Initializing with expression: "${cronExpression}"`);

    if (cron.validate(cronExpression)) {
        scheduledTask = cron.schedule(cronExpression, () => {
            console.log(`[${new Date().toLocaleString()}] Triggering scheduled automation...`);
            const childNode = spawn('node', ['src/main.js'], {
                stdio: 'inherit',
                shell: true,
                env: { ...process.env, FORCE_RUN: 'false' }
            });

            childNode.on('close', (code) => {
                console.log(`[Scheduler] Automation finished with code ${code}`);
            });
        }, {
            scheduled: true,
            timezone: "Asia/Kolkata"
        });
        console.log("[Scheduler] Status: ACTIVE and waiting...");
    } else {
        console.error(`[Scheduler] Error: Invalid cron expression "${cronExpression}"`);
    }
};

startCron();

app.get('/api/schedule', (req, res) => {
    res.json({ cron: loadSchedule() });
});

app.get('/api/next-run', (req, res) => {
    const expression = loadSchedule().trim();
    const nextRun = calculateNextRun(expression);
    if (nextRun) {
        res.json({ nextRun });
    } else {
        res.status(500).json({ error: "Failed to calculate next run" });
    }
});

app.post('/api/schedule', (req, res) => {
    const { cronExpression } = req.body;
    if (!cron.validate(cronExpression)) return res.status(400).send("Invalid Cron Format");

    try {
        let envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
        if (envContent.match(/^CRON_EXPRESSION=/m)) {
            envContent = envContent.replace(/^CRON_EXPRESSION=.*/m, `CRON_EXPRESSION=${cronExpression}`);
        } else {
            envContent += `\nCRON_EXPRESSION=${cronExpression}`;
        }
        fs.writeFileSync(path.join(__dirname, '.env'), envContent);

        // Reload environment and restart cron
        require('dotenv').config({ override: true });
        startCron();

        res.json({ success: true, newSchedule: cronExpression });
    } catch (err) {
        console.error("Failed to update schedule:", err);
        res.status(500).json({ error: "Failed to save schedule" });
    }
});

// --- SERVE FRONTEND (Fallback) ---
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`PostCraft Server running on http://localhost:${PORT}`);
});
