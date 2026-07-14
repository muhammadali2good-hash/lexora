import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure local persistence directories and files exist
const DATA_DIR = path.join(process.cwd(), "data");
const WAITLIST_FILE = path.join(DATA_DIR, "waitlist.json");
const FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(WAITLIST_FILE)) {
  fs.writeFileSync(WAITLIST_FILE, JSON.stringify([], null, 2), "utf-8");
}
if (!fs.existsSync(FEEDBACK_FILE)) {
  fs.writeFileSync(FEEDBACK_FILE, JSON.stringify([], null, 2), "utf-8");
}

// Helper to save waitlist locally
function saveWaitlistLocally(email: string) {
  try {
    const data = JSON.parse(fs.readFileSync(WAITLIST_FILE, "utf-8"));
    const timestamp = new Date().toISOString();
    const isNew = !data.some((item: any) => item.email === email);
    if (isNew) {
      data.push({ email, timestamp, synced: false });
      fs.writeFileSync(WAITLIST_FILE, JSON.stringify(data, null, 2), "utf-8");
    }
    return { success: true, isNew };
  } catch (error) {
    console.error("Local waitlist save failed:", error);
    return { success: false, isNew: false };
  }
}

// Helper to save feedback locally
function saveFeedbackLocally(name: string, email: string, message: string) {
  try {
    const data = JSON.parse(fs.readFileSync(FEEDBACK_FILE, "utf-8"));
    const timestamp = new Date().toISOString();
    const newFeedback = {
      id: Math.random().toString(36).substring(2, 11),
      name,
      email,
      message,
      timestamp,
      synced: false
    };
    data.push(newFeedback);
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(data, null, 2), "utf-8");
    return { success: true, feedback: newFeedback };
  } catch (error) {
    console.error("Local feedback save failed:", error);
    return { success: false, feedback: null };
  }
}

// Unified sheet syncing helper
async function syncToSheet(url: string, payload: any) {
  const isSheetDB = url.includes("sheetdb.io");
  let body: any;

  if (isSheetDB) {
    // SheetDB expects { data: [ { key: val } ] }
    body = {
      data: [payload]
    };
  } else {
    // Flat payload for Google Apps Script Web App
    body = payload;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(body)
    });

    return response.ok;
  } catch (error) {
    console.error("Sync to external sheet failed:", error);
    return false;
  }
}

// API Routes
app.post("/api/waitlist", async (req, res) => {
  const { email, sheetUrlOverride } = req.body;

  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  // 1. Save locally to guarantee no data loss
  const { isNew } = saveWaitlistLocally(email);

  // 2. Sync to Sheets API, SheetDB, or custom Google Apps Script Webhook
  const sheetUrl = sheetUrlOverride || process.env.GOOGLE_SHEET_URL || process.env.SHEETDB_API_URL;
  let synced = false;

  if (sheetUrl) {
    const payload = {
      timestamp: new Date().toLocaleString(),
      email: email,
      source: "Lexora Website Waitlist"
    };
    synced = await syncToSheet(sheetUrl, payload);
  }

  res.json({
    success: true,
    message: isNew ? "Email registered and secured." : "Email already registered.",
    synced,
    localCount: JSON.parse(fs.readFileSync(WAITLIST_FILE, "utf-8")).length
  });
});

app.post("/api/feedback", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  // 1. Save locally as backup
  const { feedback } = saveFeedbackLocally(name, email, message);

  let emailSent = false;

  // 2. Automatically send to muhammadali2good@gmail.com
  try {
    const response = await fetch("https://formsubmit.co/ajax/muhammadali2good@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: "Lexora Compliance - New Product Feedback"
      })
    });

    if (response.ok) {
      emailSent = true;
    } else {
      console.error("FormSubmit response not ok:", response.statusText);
    }
  } catch (err) {
    console.error("FormSubmit dispatch error:", err);
  }

  res.json({
    success: true,
    message: emailSent 
      ? "Feedback automatically sent to muhammadali2good@gmail.com" 
      : "Feedback recorded locally (email delivery pending).",
    emailSent,
    feedback
  });
});

// Admin stats endpoint (highly useful for checking signups in real-time)
app.get("/api/admin/stats", (req, res) => {
  try {
    const waitlist = JSON.parse(fs.readFileSync(WAITLIST_FILE, "utf-8"));
    const feedback = JSON.parse(fs.readFileSync(FEEDBACK_FILE, "utf-8"));
    res.json({
      waitlistCount: waitlist.length,
      feedbackCount: feedback.length,
      waitlist,
      feedback
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to read logs" });
  }
});

// Vite middleware configuration for development vs. production static serving
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
