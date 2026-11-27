import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("Gemini configuration error: GEMINI_API_KEY is missing");
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash"
];

const RETRIABLE_STATUS_CODES = new Set([429, 503, 500, 504]);

export const askAi = async (messages, options = {}) => {
    try {
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            throw new Error("Messages array is empty");
        }
        if (!ai) {
            throw new Error("GEMINI_API_KEY is missing");
        }

        const systemInstruction = messages
            .filter((message) => message.role === "system")
            .map((message) => message.content)
            .join("\n\n");

        const userContents = messages
            .filter((message) => message.role !== "system")
            .map((message) => message.content)
            .join("\n\n");

        if (!userContents.trim()) {
            throw new Error("Gemini prompt content is empty");
        }

        const configuredModels = Array.isArray(options.models) && options.models.length > 0
            ? options.models
            : DEFAULT_MODELS;

        const maxAttemptsPerModel = Number.isInteger(options.maxRetries) && options.maxRetries >= 0
            ? options.maxRetries + 1
            : 3; // 1 initial attempt + 2 retries = 3 attempts

        const initialBackoffMs = options.initialBackoffMs || 1000;
        let lastError = null;

        for (const model of configuredModels) {
            let attempt = 0;

            while (attempt < maxAttemptsPerModel) {
                attempt++;
                try {
                    const config = {};
                    if (systemInstruction) {
                        config.systemInstruction = systemInstruction;
                    }
                    if (options.responseMimeType) {
                        config.responseMimeType = options.responseMimeType;
                    }

                    const response = await ai.models.generateContent({
                        model,
                        contents: userContents,
                        config
                    });

                    const content = response?.text?.trim();
                    if (content) {
                        return content;
                    }

                    throw new Error("Gemini returned an empty response");
                } catch (error) {
                    lastError = error;
                    const status = error?.status || error?.statusCode || error?.response?.status;
                    const isRetriable = RETRIABLE_STATUS_CODES.has(status);

                    if (isRetriable && attempt < maxAttemptsPerModel) {
                        const backoffTime = initialBackoffMs * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
                        console.warn(`[Gemini API] Model ${model} returned temporary status ${status}. Retrying in ${backoffTime}ms (attempt ${attempt}/${maxAttemptsPerModel})...`);
                        await delay(backoffTime);
                        continue;
                    }

                    // If non-retriable or retries exhausted, log and fall back to the next model in sequence
                    console.warn(`[Gemini API] Model ${model} failed with status ${status || 'unknown'}. Switching to fallback model if available. Reason: ${error.message}`);
                    break;
                }
            }
        }

        if (lastError) {
            throw lastError;
        }

        throw new Error("All Gemini fallback models exhausted without returning a response");
    } catch (error) {
        const status = error?.status || error?.statusCode || error?.response?.status;
        const details = error?.message || error?.response?.data?.error?.message || String(error);
        console.error("Gemini API error:", {
            status: status || "unknown",
            message: details
        });
        throw new Error(`Gemini API error${status ? ` (${status})` : ""}: ${details}`);
    }
};
