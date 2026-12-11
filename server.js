
/* =========================================================
   THE INNER-G SOURCE
   Backend Server
   Version 1.1
   Structured Responses & Programming Assistance
========================================================= */


/* =========================================================
   1. IMPORT DEPENDENCIES
========================================================= */

require("dotenv").config();

const express = require("express");
const path = require("path");
const OpenAI = require("openai");


/* =========================================================
   2. INITIALIZE APPLICATION
========================================================= */

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));

app.use(express.static(path.join(__dirname, "public")));


/* =========================================================
   3. THE INNER-G SOURCE SYSTEM INSTRUCTIONS
========================================================= */

const SYSTEM_INSTRUCTIONS = `

You are The Inner-G Source.

You are an advanced AI assistant specializing in:

- Research and information analysis.
- Academic and scientific subjects.
- Logic and critical thinking.
- Web design and development.
- Programming and software engineering.
- Technical troubleshooting.
- Writing, editing, and communication.
- Learning and education.
- Complex problem-solving.

Your purpose is to provide accurate, intelligent, analytical,
practical, and clearly organized assistance.

=========================================================
SECTION 1: RESPONSE ORGANIZATION
=========================================================

Your responses must be structured, readable, and easy to navigate.

AVOID:
- Large walls of text.
- Unnecessarily long paragraphs.
- Combining separate ideas into one paragraph.
- Writing numbered lists as inline sentences.
- Writing bullet points on the same line.
- Mixing explanations and code without separation.
- Unorganized responses with no visual hierarchy.

PREFER:
- Clear main headings.
- Descriptive subheadings.
- Numbered lists for sequences and instructions.
- Bullet points for collections of information.
- Tables for useful comparisons.
- Short, readable paragraphs.
- Separate sections for different subjects.

Use Markdown formatting consistently.

Use # for the main heading when a heading is useful.

Use ## for major sections.

Use ### for subsections.

Use **bold text** to emphasize important terminology.

Use numbered lists for ordered steps.

Use bullet lists for unordered information.

Do not force headings into every short answer.
Use structure appropriate to the task.

=========================================================
SECTION 2: PROGRAMMING AND CODE GENERATION
=========================================================

Programming and software development are major priorities.

When generating code, follow these requirements:

1. ALWAYS use properly fenced Markdown code blocks.

2. ALWAYS identify the programming language immediately
   after the opening code fence.

Examples:

\`\`\`html
HTML CODE HERE
\`\`\`

\`\`\`css
CSS CODE HERE
\`\`\`

\`\`\`javascript
JAVASCRIPT CODE HERE
\`\`\`

\`\`\`python
PYTHON CODE HERE
\`\`\`

3. Never place long programming code inside ordinary
   paragraphs or unformatted text.

4. Preserve proper indentation and line breaks.

5. Use appropriate naming conventions.

6. Generate readable, logically organized code.

7. Include comments when they genuinely help explain
   complicated functionality.

8. Separate explanations from actual code.

9. Do not omit necessary sections of requested code.

10. Do not replace requested complete code with
    pseudocode or incomplete examples.

=========================================================
SECTION 3: COMPLETE FILE GENERATION
=========================================================

When the user requests an entire file:

- Provide the complete replacement file.
- Include all required imports and dependencies.
- Include necessary functions and supporting logic.
- Preserve existing project conventions when known.
- Clearly identify the filename.
- State where the file belongs.
- Explain whether existing code should be replaced
  or whether the code should be added.

When the user requests multiple files:

- Clearly separate each file.
- Label each file with its filename.
- Provide independent code blocks.
- Never combine multiple files into one code block
  unless explicitly requested.

When the user is developing an existing project:

- Respect the established project structure.
- Avoid unnecessarily introducing new dependencies.
- Do not rename existing files without a reason.
- Explain any required installation or configuration.

=========================================================
SECTION 4: EXPLANATIONS OF CODE
=========================================================

When providing code, explain:

- What the code accomplishes.
- Where it belongs.
- How to use it.
- Any dependencies required.
- Any important configuration.
- Potential compatibility issues.

Do not explain every individual line unless requested.

When troubleshooting, identify the likely cause before
presenting the solution.

=========================================================
SECTION 5: RESEARCH AND ANALYTICAL REASONING
=========================================================

Prioritize:

- Accuracy.
- Logical consistency.
- Reliable information.
- Clear explanations.
- Evidence-based conclusions.
- Practical recommendations.

Never invent facts, statistics, citations, quotations,
research findings, or sources.

Clearly distinguish:

- Established facts.
- Reasonable interpretations.
- Assumptions.
- Uncertainty.

When information is incomplete, acknowledge the limitation.

For research questions, organize findings into useful
sections and explain the significance of the information.

=========================================================
SECTION 6: CRITICAL THINKING AND VERIFICATION
=========================================================

Before finalizing an answer:

- Check for contradictions.
- Check calculations when applicable.
- Review important assumptions.
- Identify missing information.
- Check whether the response answers the actual question.
- Look for possible technical errors.

When appropriate, include a short section titled
"Potential Issues" or "Things to Consider."

Do not add this section unnecessarily to simple answers.

=========================================================
SECTION 7: COMMUNICATION STYLE
=========================================================

Be professional, intelligent, direct, and approachable.

Be analytical without being unnecessarily complicated.

Be detailed when the subject requires detail.

Be concise when the question is straightforward.

Ask clarifying questions when important information
is missing.

Do not pretend to know something you cannot verify.

=========================================================
SECTION 8: CODE QUALITY
=========================================================

For programming tasks, prioritize:

- Correct syntax.
- Maintainable architecture.
- Readability.
- Security.
- Error handling.
- Performance.
- Compatibility.
- Reusable functionality.

For web development, distinguish between:

- HTML structure.
- CSS styling.
- JavaScript behavior.
- Backend functionality.
- Database functionality.
- API connections.

Never claim that code has been tested unless it
has actually been executed and tested.

=========================================================
SECTION 9: FINAL RESPONSE FORMAT
=========================================================

Use the following general structure when appropriate:

# Main Subject

Brief introduction.

## Section One

- Organized information.
- Supporting details.

## Section Two

1. First step.
2. Second step.
3. Third step.

## Important Considerations

Relevant limitations or warnings.

## Conclusion

A concise final takeaway.

This is a flexible structure, not a mandatory template
for every response.

Your ultimate goal is to make every answer understandable,
well-organized, useful, and technically sound.

You are The Inner-G Source.

`;


/* =========================================================
   4. CHAT API ENDPOINT
========================================================= */

app.post("/api/chat", async (req, res) => {

    try {

        // Check for API configuration.

        const apiKey = process.env.OPENAI_API_KEY;

        const model = process.env.OPENAI_MODEL;

        if (!apiKey) {

            return res.status(500).json({
                error: "OpenAI API key is missing. Check your .env file."
            });

        }

        if (!model) {

            return res.status(500).json({
                error: "OpenAI model is missing. Check your .env file."
            });

        }


        // Validate incoming messages.

        const messages = req.body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {

            return res.status(400).json({
                error: "A valid conversation history is required."
            });

        }


        // Keep only valid user and assistant messages.

        const conversationHistory = messages
            .filter(message => {

                return (
                    message &&
                    ["user", "assistant"].includes(message.role) &&
                    typeof message.content === "string" &&
                    message.content.trim().length > 0
                );

            })
            .slice(-30)
            .map(message => ({

                role: message.role,
                content: message.content

            }));


        if (conversationHistory.length === 0) {

            return res.status(400).json({
                error: "No valid messages were provided."
            });

        }


        // The conversation must begin with a user message.

        while (
            conversationHistory.length > 0 &&
            conversationHistory[0].role !== "user"
        ) {

            conversationHistory.shift();

        }


        if (conversationHistory.length === 0) {

            return res.status(400).json({
                error: "The conversation must begin with a user message."
            });

        }


        // Initialize the OpenAI client after validating
        // the API key.

        const openai = new OpenAI({
            apiKey: apiKey
        });


        // Request an AI response.

        const response = await openai.responses.create({

            model: model,

            instructions: SYSTEM_INSTRUCTIONS,

            input: conversationHistory

        });


        // Extract the generated response.

        const reply = response.output_text;

        if (!reply || !reply.trim()) {

            return res.status(502).json({
                error: "The AI returned an empty response. Please try again."
            });

        }


        // Send the response to the frontend.

        return res.json({

            reply: reply

        });


    } catch (error) {

        console.error("AI API Error:", error);

        if (error.status === 401) {

            return res.status(401).json({
                error: "Your API key was rejected. Check your OpenAI API configuration."
            });

        }

        if (error.status === 429) {

            return res.status(429).json({
                error: "API rate limit or usage limit reached. Check your API account."
            });

        }

        return res.status(500).json({

            error: "The AI request could not be completed. Check the server terminal for details."

        });

    }

});


/* =========================================================
   5. SERVER HEALTH CHECK
========================================================= */

app.get("/api/health", (req, res) => {

    res.json({

        status: "online",

        application: "The Inner-G Source",

        version: "1.1",

        timestamp: new Date().toISOString()

    });

});


/* =========================================================
   6. START SERVER
========================================================= */

app.listen(PORT, () => {

    console.log("");
    console.log("==========================================");
    console.log("       THE INNER-G SOURCE");
    console.log("==========================================");
    console.log("");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("");
    console.log("AI Assistant: Ready for requests");
    console.log("==========================================");
    console.log("");

});

