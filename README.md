
# THE INNER-G SOURCE

### Local AI Assistant for Research, Programming, and Development

The Inner-G Source is a locally developed AI assistant designed to support thoughtful discussion, research, analytical reasoning, writing, programming, and software development.

The goal is to create a specialized AI tool that works similarly to ChatGPT while focusing on academic, technical, logical, and research-oriented assistance.

---

## 1. Project Goals

The Inner-G Source is designed to help users:

- Research and explore subjects.
- Analyze information and evaluate ideas.
- Have detailed conversations.
- Write, revise, and organize content.
- Generate, explain, and troubleshoot code.
- Learn web design and software development.
- Explore programming languages and technologies.
- Work through technical problems step by step.

The assistant should prioritize accuracy, clear reasoning, practical explanations, and intellectual depth.

---

## 2. Version 1.0 Features

The initial version includes:

- AI-powered conversations through an API.
- Chat history saved locally.
- Create new conversations.
- Rename conversations.
- Delete conversations.
- Send and receive messages.
- Dark-themed interface.
- Local development through localhost.

### Planned Future Features

- Advanced syntax highlighting.
- Improved code formatting and copy controls.
- File attachments.
- More advanced programming assistance.
- Additional customization options.
- Expanded conversation management.

Features listed as planned are not necessarily implemented yet.

---

## 3. Project Structure

```text
THE-INNER-G-SOURCE/
│
├── public/
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── .env
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
├── server.js
└── node_modules/
```

### File Descriptions

| File | Purpose |
|---|---|
| index.html | Main application interface |
| styles.css | Application appearance and layout |
| script.js | Browser-side application functionality |
| server.js | Backend server and AI API connection |
| .env | Private API configuration |
| .gitignore | Prevents private and unnecessary files from being tracked |
| package.json | Project information and dependencies |
| package-lock.json | Records installed dependency versions |
| README.md | Project documentation |
| node_modules/ | Installed project dependencies |

---

## 4. Requirements

Before running the project, install:

- Node.js
- npm
- A code editor, such as Visual Studio Code
- An OpenAI API account and API key

---

## 5. Environment Configuration

Create a `.env` file in the main project folder.

Add your own API configuration:

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=your_available_model
PORT=3000
```

Important:

- Never share your API key.
- Never place your API key inside the public folder.
- Never upload your `.env` file to GitHub.
- Replace the model placeholder with a model available to your API account.

---

## 6. Installation

Open a terminal in the main project folder.

Install the project dependencies:

```bash
npm install
```

This installs the packages listed in package.json and generates or updates package-lock.json.

---

## 7. Running the Application

Start the development server:

```bash
npm run dev
```

Once the server starts, open:

http://localhost:3000

To stop the server, press:

```text
CTRL + C
```

---

## 8. Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Application structure |
| CSS | Visual design |
| JavaScript | Frontend functionality |
| Node.js | Server runtime |
| Express | Backend framework |
| OpenAI API | AI responses |
| dotenv | Environment configuration |
| Local Storage | Local conversation persistence |

---

## 9. Privacy and Security

The project uses a private server-side API connection.

The API key must remain in the `.env` file and must never be exposed through browser-side JavaScript.

Conversation history is currently stored in the browser's local storage. This means conversations are associated with the browser and device where they were created.

---

## 10. Development Roadmap

### Version 1.0 — Foundation
- [x] Basic interface
- [x] Backend server
- [x] API integration structure
- [x] Local conversation storage
- [x] Conversation management

### Version 1.1 — Code Assistance
- [ ] Advanced syntax highlighting
- [ ] Language-specific code formatting
- [ ] Copy-code controls
- [ ] Improved code presentation

### Version 1.2 — Expanded Functionality
- [ ] File attachments
- [ ] Improved chat organization
- [ ] Additional assistant controls

### Future Development
- [ ] More advanced development tools
- [ ] Expanded programming capabilities
- [ ] Additional customization
- [ ] Further security and performance improvements

---

## Project Vision

The Inner-G Source is intended to become more than a basic chatbot.

It is a guided source of knowledge, reasoning, research, and technical assistance — a place where ideas can be examined, challenged, developed, and brought into reality.

**THE INNER-G SOURCE**

