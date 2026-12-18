const express = require("express");
const OpenAI = require("openai");

const app = express();

app.use(express.json({ limit: "100kb" }));

app.use(express.static("public"));

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/chat", async (req, res) => {
    try {
        const messages = req.body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please send a message."
            });
        }

        if (messages.length > 40) {
            return res.status(400).json({
                error: "Conversation is too long. Start a new chat."
            });
        }

        const input = messages.map(message => {
            if (
                !["user", "assistant"].includes(message.role) ||
                typeof message.content !== "string" ||
                message.content.length > 10000
            ) {
                throw new Error("Invalid message.");
            }

            return {
                role: message.role,
                content: message.content
            };
        });

        const response = await client.responses.create({
            model: process.env.OPENAI_MODEL || "gpt-6.3-astra",

            instructions:
                "You are MinedAI, a helpful and friendly AI assistant. " +
                "Answer clearly, accurately, and helpfully.",

            input: input
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {
        console.error("MinedAI error:", error);

        res.status(500).json({
            error: "MinedAI couldn't generate a response. Please try again."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("MinedAI running on port " + PORT);
});