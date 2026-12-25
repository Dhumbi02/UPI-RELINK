const express = require("express");
const router = express.Router();

const DEFAULT_MODEL = "gemini-2.5-flash";
const MAX_HISTORY_MESSAGES = 20;
const REQUEST_TIMEOUT_MS = 20000;

const SYSTEM_INSTRUCTION = [
    "You are the helpful AI assistant for UPI-RELINK, a web portal for mobile-number reassignment risk detection and digital identity protection.",
    "Answer both general questions and UPI-RELINK-related questions clearly, accurately, and concisely.",
    "In UPI-RELINK, users can check mobile numbers for reassignment indicators and AI risk assessments (Check Mobile Number), report issues (Submit Complaint), track complaints (Complaint Status), view alerts (Notifications), and review account info (Profile).",
    "For safety, remind users never to share sensitive credentials such as OTPs, UPI PINs, passwords, or CVVs."
].join(" ");

function buildContents(history, message) {
    const contents = [];

    if (Array.isArray(history)) {
        const recent = history.slice(-MAX_HISTORY_MESSAGES);
        for (const item of recent) {
            const role = item?.role === "model" ? "model" : item?.role === "user" ? "user" : null;
            const text = typeof item?.text === "string" ? item.text.trim() : "";
            if (!role || !text) continue;
            // Gemini conversations must start with a user message
            if (contents.length === 0 && role !== "user") continue;
            contents.push({ role, parts: [{ text }] });
        }
    }

    contents.push({ role: "user", parts: [{ text: message }] });
    return contents;
}

// Help chatbot (Google Gemini API)
router.post("/chat", async (req, res) => {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) {
        return res.status(400).json({
            success: false,
            error: "Please enter a message before sending."
        });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
        return res.status(503).json({
            success: false,
            error: "AI assistant is not configured yet. Set GEMINI_API_KEY in the backend .env file and restart the server."
        });
    }

    const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const contents = buildContents(req.body?.history, message);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
                system_instruction: {
                    parts: [{ text: SYSTEM_INSTRUCTION }]
                },
                contents
            }),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                return res.status(502).json({
                    success: false,
                    error: "Gemini API authentication failed. Please verify GEMINI_API_KEY in the backend .env file."
                });
            }
            if (response.status === 429) {
                return res.status(429).json({
                    success: false,
                    error: "The AI service is currently rate-limited. Please wait a moment and try again."
                });
            }
            if (response.status === 404) {
                return res.status(502).json({
                    success: false,
                    error: `Configured Gemini model "${model}" was not found. Check GEMINI_MODEL in the backend .env file.`
                });
            }
            console.error("Gemini API error:", response.status, data?.error?.message || "Unknown error");
            return res.status(502).json({
                success: false,
                error: "The AI service could not process your request right now. Please try again."
            });
        }

        const candidate = data?.candidates?.[0];
        const reply = (candidate?.content?.parts || [])
            .filter((part) => typeof part?.text === "string")
            .map((part) => part.text)
            .join("")
            .trim();

        if (!reply) {
            const blocked = candidate?.finishReason === "SAFETY" || data?.promptFeedback?.blockReason;
            return res.status(502).json({
                success: false,
                error: blocked
                    ? "I cannot answer that request due to safety restrictions. Please rephrase your question."
                    : "The AI service returned an empty response. Please try again."
            });
        }

        return res.json({
            success: true,
            message: reply
        });
    } catch (error) {
        if (error?.name === "TimeoutError" || error?.name === "AbortError") {
            return res.status(504).json({
                success: false,
                error: "The AI service timed out. Please try again."
            });
        }
        console.error("Help Chat Error:", error?.message || error);
        return res.status(502).json({
            success: false,
            error: "Could not reach the AI service. Please try again later."
        });
    }
});

module.exports = router;