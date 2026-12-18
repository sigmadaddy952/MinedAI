const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendButton = document.getElementById("sendButton");
const historyList = document.getElementById("historyList");

let conversation = [];

function addMessage(text, sender) {
    welcome.style.display = "none";

    const message = document.createElement("div");

    message.className = sender === "user"
        ? "message user-message"
        : "message ai-message";

    message.textContent = text;

    messages.appendChild(message);

    const chatContainer = document.getElementById("chatContainer");

    chatContainer.scrollTop = chatContainer.scrollHeight;

    return message;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = input.value.trim();

    if (!text || sendButton.disabled) return;

    addMessage(text, "user");

    conversation.push({
        role: "user",
        content: text
    });

    input.value = "";
    sendButton.disabled = true;

    const loading = addMessage("MinedAI is thinking...", "ai");

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: conversation
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        loading.textContent = data.reply;

        conversation.push({
            role: "assistant",
            content: data.reply
        });

    } catch (error) {
        loading.textContent = "Error: " + error.message;
    }

    sendButton.disabled = false;
    input.focus();
});

document.getElementById("newChat").addEventListener("click", () => {
    conversation = [];
    messages.innerHTML = "";
    welcome.style.display = "block";
});

input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
    }
});