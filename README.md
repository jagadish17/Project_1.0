# LinkedIn Auto-Poster (Human-in-the-Loop)

A high-trust automation tool that generates industry-relevant LinkedIn posts, requests your approval via email, and automatically posts them upon receiving a "PROCEED" reply.

## Prerequisites

1.  **Node.js** installed.
2.  **Gmail Account** with App Password enabled (2FA > App Passwords).
3.  **Google Gemini API Key** (Free tier from `aistudio.google.com`).
4.  **LinkedIn Account**.

## Installation

1.  Open this folder in your terminal.
2.  Run `npm install` to install dependencies (if not already done).
3.  Copy `.env.example` to `.env`.
4.  Fill in the `.env` file with your credentials:
    *   `EMAIL_USER`: Your Gmail address.
    *   `EMAIL_PASS`: Your Gmail App Password.
    *   `EMAIL_TO`: The email address where you want to receive approval requests.
    *   `GEMINI_API_KEY`: Your AI API key.
    *   `LINKEDIN_USER` / `LINKEDIN_PASS`: Your LinkedIn credentials.

## Usage

### First Run (Authentication)
The first time you run the tool, it will open a browser to log you in.

```bash
node src/main.js
```

If successful, it saves your session to `data/auth.json`.

### Daily Automation
Schedule `node src/main.js` to run daily.

## Approval Workflow
1.  Review the "LinkedIn Post Draft" email.
2.  Reply with exactly: **PROCEED**
3.  The tool posts to LinkedIn.
