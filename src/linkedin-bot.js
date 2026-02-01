const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const config = require('./config');

const AUTH_FILE = path.join(config.DATA_DIR, 'auth.json');

async function ensureDataDir() {
    if (!fs.existsSync(config.DATA_DIR)) {
        fs.mkdirSync(config.DATA_DIR, { recursive: true });
    }
}

async function postToLinkedIn(content) {
    await ensureDataDir();

    console.log("Launching browser...");
    const browser = await chromium.launch({
        headless: false, // Visible browser as requested
        args: ['--start-maximized'] // Looks more human
    });

    const context = await browser.newContext({
        storageState: fs.existsSync(AUTH_FILE) ? AUTH_FILE : undefined,
        viewport: { width: 1280, height: 720 },
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });

    const page = await context.newPage();

    try {
        console.log("Navigating to LinkedIn...");
        await page.goto('https://www.linkedin.com/feed/', { timeout: 60000 });

        // Check if logged in
        if (await page.getByText('Sign in').isVisible() || await page.url().includes('login')) {
            console.log("Not logged in. Performing login...");
            if (!config.LINKEDIN_USER || !config.LINKEDIN_PASS) {
                throw new Error("LinkedIn credentials missing and no session saved.");
            }

            await page.fill('#username', config.LINKEDIN_USER);
            await page.fill('#password', config.LINKEDIN_PASS);
            await page.click('[type="submit"]');

            // Wait for navigation and verify
            await page.waitForURL('**/feed/**');

            // Save state
            await context.storageState({ path: AUTH_FILE });
            console.log("Session saved.");
        }

        // Random human delay
        await page.waitForTimeout(3000 + Math.random() * 2000);

        console.log("Starting post creation...");
        // Click "Start a post"
        // Selectors on LinkedIn can vary, using text is often effectively stable for this main button
        await page.getByText('Start a post', { exact: false }).first().click();

        await page.waitForSelector('.ql-editor', { state: 'visible' });
        await page.waitForTimeout(1000);

        // Type content human-like
        console.log("Typing content...");
        // Note: Playwright's type is char by char.
        await page.locator('.ql-editor').type(content, { delay: 50 });

        await page.waitForTimeout(2000);

        // Click Post
        console.log("Clicking Post button...");
        // The Post button usually has text "Post"
        // We need to be careful not to click other "Post" buttons
        const postButton = page.locator('button.share-actions__primary-action');

        if (await postButton.isVisible() && await postButton.isEnabled()) {
            await postButton.click();
            console.log("Post submitted!");

            // Wait for confirmation toast or modal close
            await page.waitForTimeout(5000);
        } else {
            console.error("Post button not found or disabled.");
            // Take screenshot for debug
            await page.screenshot({ path: 'debug-post.png' });
        }

    } catch (err) {
        console.error("Error posting to LinkedIn:", err);
        await page.screenshot({ path: 'error-linkedin.png' });
        throw err;
    } finally {
        await browser.close();
    }
}

module.exports = { postToLinkedIn };
