const nodemailer = require('nodemailer');
const imaps = require('imap-simple');
const config = require('./config');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASS
    }
});

async function sendApprovalEmail(postContent) {
    console.log(`Attempting to send email via ${config.EMAIL_USER}...`);

    try {
        // Verify connection first
        await transporter.verify();
        console.log("SMTP Connection verified.");

        const mailOptions = {
            from: config.EMAIL_USER,
            to: config.EMAIL_TO,
            subject: "Daily LinkedIn Post Draft (Content Only)",
            text: `Here is your generated LinkedIn post for today:\n\n${postContent}\n\n(Auto-posting is currently disabled.)`
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent successfully! MessageId:", info.messageId);
    } catch (error) {
        console.error("EMAIL SENDING FAILED:");
        console.error(error);
        throw error; // Re-throw to be caught by main.js
    }
}

async function checkInboxForApproval(subjectFilter) {
    const imapConfig = {
        imap: {
            user: config.EMAIL_USER,
            password: config.EMAIL_PASS,
            host: 'imap.gmail.com',
            port: 993,
            tls: true,
            authTimeout: 3000
        }
    };

    try {
        const connection = await imaps.connect(imapConfig);
        await connection.openBox('INBOX');

        const searchCriteria = [
            ['UNSEEN'],
            ['HEADER', 'SUBJECT', subjectFilter] // Look for replies to our subject
        ];

        const fetchOptions = {
            bodies: ['HEADER', 'TEXT'],
            markSeen: true
        };

        const messages = await connection.search(searchCriteria, fetchOptions);

        let decision = null;

        for (const item of messages) {
            const allParts = item.parts;
            const textPart = allParts.find(p => p.which === 'TEXT');

            if (textPart) {
                const body = textPart.body;
                // Simple parsing to get the latest reply. 
                // In a real robust system, we might need to parse out the quoted text.
                // For now, we look for "PROCEED" in the first few lines or the whole body if short.

                const lines = body.split('\n').map(l => l.trim()).filter(l => l.length > 0);

                // Check the first valid line of the reply
                if (lines.length > 0 && lines[0].toUpperCase() === 'PROCEED') {
                    decision = 'PROCEED';
                } else if (body.includes('PROCEED')) {
                    // Fallback: strictly check if the user just typed PROCEED and maybe signature
                    decision = 'PROCEED';
                } else {
                    decision = 'CANCEL';
                }
            }
        }

        connection.end();
        return decision;
    } catch (err) {
        console.error("IMAP Error:", err);
        return null;
    }
}

async function waitForApprovalLogic() {
    console.log(`Waiting for approval. Polling every ${config.CHECK_INTERVAL_MS / 1000} seconds...`);
    const startTime = Date.now();

    while (Date.now() - startTime < config.MAX_WAIT_TIME_MS) {
        const decision = await checkInboxForApproval("Re: LinkedIn Post Draft – Approval Needed");

        if (decision === 'PROCEED') {
            console.log("Approval received: PROCEED");
            return true;
        } else if (decision === 'CANCEL') {
            console.log("Approval denied. Cancellation received.");
            return false;
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, config.CHECK_INTERVAL_MS));
    }

    console.log("Timed out waiting for approval.");
    return false;
}

module.exports = { sendApprovalEmail, waitForApprovalLogic };
