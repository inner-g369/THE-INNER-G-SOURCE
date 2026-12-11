
/* =========================================================
   THE INNER-G SOURCE
   Main Application JavaScript
   Version 1.1 - Structured Responses & Code Formatting
========================================================= */


/* =========================================================
   1. ELEMENT REFERENCES
========================================================= */

const chatHistory = document.getElementById("chatHistory");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const newChatButton = document.getElementById("newChatButton");
const messagesContainer = document.getElementById("messages");
const welcomeScreen = document.getElementById("welcomeScreen");
const attachmentButton = document.getElementById("attachmentButton");


/* =========================================================
   2. APPLICATION STATE
========================================================= */

const STORAGE_KEY = "innerG_conversations";

let conversations = [];
let activeConversationId = null;
let isSending = false;


/* =========================================================
   3. MARKDOWN CONFIGURATION
========================================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


function configureMarkdown() {

    if (typeof marked === "undefined") {
        console.error("Marked.js did not load.");
        return;
    }

    const renderer = new marked.Renderer();

    // Custom code block rendering
    renderer.code = function ({ text, lang }) {

        const code = text || "";
        const language = (lang || "plaintext")
            .split(/\s+/)[0]
            .replace(/[^a-zA-Z0-9_+-]/g, "");

        const safeCode = escapeHTML(code);
        const safeLanguage = escapeHTML(language);

        return `
            <div class="code-block-container">

                <div class="code-block-header">

                    <span class="code-language">
                        ${safeLanguage.toUpperCase()}
                    </span>

                    <button
                        class="copy-code-button"
                        type="button"
                        aria-label="Copy code"
                    >
                        Copy Code
                    </button>

                </div>

                <pre class="code-block"><code class="language-${safeLanguage}">${safeCode}</code></pre>

            </div>
        `;
    };

    marked.setOptions({
        gfm: true,
        breaks: false,
        pedantic: false
    });

    marked.use({
        renderer
    });
}


configureMarkdown();


/* =========================================================
   4. SECURE MARKDOWN RENDERING
========================================================= */

function renderMarkdown(content) {

    const text = String(content ?? "");

    if (typeof marked === "undefined") {
        return escapeHTML(text).replace(/\n/g, "<br>");
    }

    try {

        const parsedMarkdown = marked.parse(text);

        if (typeof DOMPurify !== "undefined") {
            return DOMPurify.sanitize(parsedMarkdown);
        }

        // Safe fallback if the sanitizer fails to load.
        return escapeHTML(text).replace(/\n/g, "<br>");

    } catch (error) {

        console.error("Markdown rendering error:", error);

        return escapeHTML(text).replace(/\n/g, "<br>");
    }
}


/* =========================================================
   5. SYNTAX HIGHLIGHTING
========================================================= */

function highlightCodeBlocks(container = messagesContainer) {

    if (!container || typeof hljs === "undefined") {
        return;
    }

    const codeBlocks = container.querySelectorAll(
        ".code-block code"
    );

    codeBlocks.forEach(code => {

        if (code.dataset.highlighted) {
            delete code.dataset.highlighted;
        }

        try {
            hljs.highlightElement(code);
        } catch (error) {
            console.error("Code highlighting error:", error);
        }

    });
}


/* =========================================================
   6. COPY CODE FUNCTIONALITY
========================================================= */

async function copyCode(button) {

    const container = button.closest(".code-block-container");
    const codeElement = container?.querySelector("pre code");

    if (!codeElement) {
        return;
    }

    const code = codeElement.textContent;

    try {

        await navigator.clipboard.writeText(code);

        button.textContent = "Copied!";

        button.classList.add("copied");

        setTimeout(() => {
            button.textContent = "Copy Code";
            button.classList.remove("copied");
        }, 1800);

    } catch (error) {

        // Fallback for browsers where clipboard access is unavailable.
        const temporaryTextArea = document.createElement("textarea");

        temporaryTextArea.value = code;
        temporaryTextArea.style.position = "fixed";
        temporaryTextArea.style.opacity = "0";

        document.body.appendChild(temporaryTextArea);

        temporaryTextArea.select();

        try {
            document.execCommand("copy");
            button.textContent = "Copied!";

            setTimeout(() => {
                button.textContent = "Copy Code";
            }, 1800);

        } catch (copyError) {
            button.textContent = "Copy Failed";
        }

        temporaryTextArea.remove();
    }
}


// Event delegation allows every generated code block to have a copy button.
messagesContainer.addEventListener("click", event => {

    const button = event.target.closest(".copy-code-button");

    if (button) {
        copyCode(button);
    }

});


/* =========================================================
   7. LOCAL CONVERSATION STORAGE
========================================================= */

function loadConversations() {

    try {

        const savedConversations = localStorage.getItem(STORAGE_KEY);

        conversations = savedConversations
            ? JSON.parse(savedConversations)
            : [];

        if (!Array.isArray(conversations)) {
            conversations = [];
        }

    } catch (error) {

        console.error("Could not load conversations:", error);

        conversations = [];
    }

    if (conversations.length > 0) {

        const mostRecent = conversations.sort(
            (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
        )[0];

        activeConversationId = mostRecent.id;

    } else {

        createNewConversation();
        return;
    }

    renderChatHistory();
    renderMessages();
}


function saveConversations() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(conversations)
        );

    } catch (error) {

        console.error("Could not save conversations:", error);

        alert(
            "Your conversation could not be saved. " +
            "Your browser may be running out of storage."
        );
    }
}


/* =========================================================
   8. CREATE NEW CONVERSATION
========================================================= */

function createNewConversation() {

    const conversation = {

        id: crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(),

        title: "New Conversation",

        messages: [],

        updatedAt: Date.now()
    };

    conversations.unshift(conversation);

    activeConversationId = conversation.id;

    saveConversations();

    renderChatHistory();
    renderMessages();

    messageInput.focus();
}


function getActiveConversation() {

    return conversations.find(
        conversation => conversation.id === activeConversationId
    );
}


/* =========================================================
   9. RENDER CONVERSATION HISTORY
========================================================= */

function renderChatHistory() {

    chatHistory.innerHTML = "";

    conversations
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        .forEach(conversation => {

            const chatItem = document.createElement("div");

            chatItem.className = "chat-history-item";

            if (conversation.id === activeConversationId) {
                chatItem.classList.add("active");
            }

            const title = document.createElement("span");

            title.className = "chat-history-title";
            title.textContent = conversation.title || "New Conversation";

            chatItem.appendChild(title);

            chatItem.addEventListener("click", () => {

                activeConversationId = conversation.id;

                renderChatHistory();
                renderMessages();

            });

            chatItem.addEventListener("contextmenu", event => {

                event.preventDefault();

                activeConversationId = conversation.id;

                manageConversation();
            });

            chatHistory.appendChild(chatItem);

        });
}


/* =========================================================
   10. RENAME AND DELETE CONVERSATIONS
========================================================= */

function manageConversation() {

    const conversation = getActiveConversation();

    if (!conversation) {
        return;
    }

    const action = prompt(
        "Manage conversation:\n\n" +
        "1. Rename conversation\n" +
        "2. Delete conversation\n\n" +
        "Enter 1 or 2:"
    );

    if (action === "1") {
        renameConversation();
    }

    if (action === "2") {
        deleteConversation();
    }
}


function renameConversation() {

    const conversation = getActiveConversation();

    if (!conversation) {
        return;
    }

    const newTitle = prompt(
        "Enter a new conversation name:",
        conversation.title
    );

    if (newTitle && newTitle.trim()) {

        conversation.title = newTitle.trim();

        saveConversations();
        renderChatHistory();
    }
}


function deleteConversation() {

    const conversation = getActiveConversation();

    if (!conversation) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) {
        return;
    }

    conversations = conversations.filter(
        item => item.id !== activeConversationId
    );

    if (conversations.length === 0) {

        activeConversationId = null;

        saveConversations();

        createNewConversation();

        return;
    }

    activeConversationId = conversations[0].id;

    saveConversations();

    renderChatHistory();
    renderMessages();
}


/* =========================================================
   11. RENDER MESSAGES
========================================================= */

function renderMessages() {

    const conversation = getActiveConversation();

    messagesContainer.innerHTML = "";

    if (!conversation) {
        welcomeScreen.style.display = "flex";
        return;
    }

    const hasMessages = conversation.messages.length > 0;

    welcomeScreen.style.display = hasMessages ? "none" : "flex";

    conversation.messages.forEach(message => {

        addMessageToScreen(message.role, message.content);

    });

    highlightCodeBlocks();

    scrollToBottom();
}


function addMessageToScreen(role, content) {

    const messageElement = document.createElement("div");

    messageElement.className = `message ${role}-message`;

    const contentElement = document.createElement("div");

    contentElement.className = "message-content";

    contentElement.innerHTML = renderMarkdown(content);

    messageElement.appendChild(contentElement);

    messagesContainer.appendChild(messageElement);

    highlightCodeBlocks(messageElement);

    return messageElement;
}


/* =========================================================
   12. ADD MESSAGE TO CONVERSATION
========================================================= */

function addMessage(role, content) {

    const conversation = getActiveConversation();

    if (!conversation) {
        return;
    }

    const message = {
        role,
        content,
        timestamp: Date.now()
    };

    conversation.messages.push(message);

    conversation.updatedAt = Date.now();

    if (
        role === "user" &&
        conversation.title === "New Conversation"
    ) {

        conversation.title = content
            .trim()
            .replace(/\s+/g, " ")
            .slice(0, 45);

    }

    saveConversations();

    renderChatHistory();

    welcomeScreen.style.display = "none";

    addMessageToScreen(role, content);

    scrollToBottom();
}


/* =========================================================
   13. LOADING INDICATOR
========================================================= */

function showLoadingIndicator() {

    const loading = document.createElement("div");

    loading.className = "message assistant-message loading-message";

    loading.id = "aiLoadingIndicator";

    loading.innerHTML = `
        <div class="message-content">
            <span class="loading-text">The Inner-G Source is thinking...</span>
        </div>
    `;

    messagesContainer.appendChild(loading);

    scrollToBottom();
}


function removeLoadingIndicator() {

    const loading = document.getElementById("aiLoadingIndicator");

    if (loading) {
        loading.remove();
    }
}


/* =========================================================
   14. SEND MESSAGE TO AI
========================================================= */

async function sendMessage() {

    const content = messageInput.value.trim();

    if (!content || isSending) {
        return;
    }

    if (!getActiveConversation()) {
        createNewConversation();
    }

    const conversation = getActiveConversation();

    if (!conversation) {
        return;
    }

    isSending = true;

    sendButton.disabled = true;

    messageInput.disabled = true;

    addMessage("user", content);

    messageInput.value = "";

    messageInput.style.height = "auto";

    showLoadingIndicator();

    try {

        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                messages: conversation.messages.map(message => ({
                    role: message.role,
                    content: message.content
                }))

            })

        });


        if (!response.ok) {

            let errorMessage = "The AI request failed.";

            try {

                const errorData = await response.json();

                errorMessage =
                    errorData.error ||
                    errorData.message ||
                    errorMessage;

            } catch (error) {
                // Keep the default error message.
            }

            throw new Error(errorMessage);
        }


        const data = await response.json();

        if (!data.reply) {
            throw new Error("The AI returned an empty response.");
        }

        removeLoadingIndicator();

        addMessage("assistant", data.reply);

    } catch (error) {

        removeLoadingIndicator();

        console.error("AI request error:", error);

        addMessage(
            "assistant",
            "**Something went wrong.**\n\n" +
            escapeHTML(error.message) +
            "\n\nPlease check your server and API configuration, then try again."
        );

    } finally {

        isSending = false;

        sendButton.disabled = false;

        messageInput.disabled = false;

        messageInput.focus();

        scrollToBottom();
    }
}


/* =========================================================
   15. SCROLL MANAGEMENT
========================================================= */

function scrollToBottom() {

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
}


/* =========================================================
   16. MESSAGE INPUT BEHAVIOR
========================================================= */

// Enter sends a message.
// Shift + Enter creates a new line.

messageInput.addEventListener("keydown", event => {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {

        event.preventDefault();

        sendMessage();
    }

});


// Automatically expand the input as the user types.

messageInput.addEventListener("input", () => {

    messageInput.style.height = "auto";

    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 180) + "px";

});


/* =========================================================
   17. BUTTON EVENTS
========================================================= */

sendButton.addEventListener("click", sendMessage);

newChatButton.addEventListener(
    "click",
    createNewConversation
);


attachmentButton.addEventListener("click", () => {

    alert(
        "File attachments will be added in a future version."
    );

});


/* =========================================================
   18. INITIALIZE APPLICATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    loadConversations();

    console.log(
        "The Inner-G Source initialized successfully."
    );

});

