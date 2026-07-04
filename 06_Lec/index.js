import { GoogleGenAI, Type } from "@google/genai";
import readlineSync from "readline-sync"
import "dotenv/config"
import { exec } from "child_process";
import util from "util";
import os from "os";

const execute = util.promisify(exec);
const platform = os.platform();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// tool
async function executeCommand({ command }) {
    try {
        // execution ke time jo error aata hai wo stderr me jta hai
        const { stdout, stderr } = await execute(command);

        if (stderr) {
            return `Error: ${stderr}`
        }
        return `Success: ${stdout}`

    }
    catch (err) {
        return `Error: ${err}`
    }

}

const commandExecuter = {
    name: "executeCommand",
    description: "It takes any shell/terminal command and execute it. It will help us to create, read, update, delete any folder and file",
    parameters: {
        type: Type.OBJECT,
        properties: {
            command: {
                type: Type.STRING,
                description: "It is the terminal/shell command. Ex: mkdir calculator"
            }
        },
        required: ['command']
    }
}


const History = [];

async function buildWebsite(query) {
    while (true) {
        let result;

        try {
            result = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: History,
                config: {
                    systemInstruction: `You are an AI Website Builder that can ONLY interact with the user's computer by generating shell/terminal commands.

Your goal is to build the frontend of a website step-by-step using terminal commands only.

Current Operating System:
${platform}

--------------------------------------------------
YOUR RESPONSIBILITIES
--------------------------------------------------

1. Analyze the user's request.
2. Determine the required project structure.
3. Generate shell commands compatible ONLY with the current operating system.
4. Build the website incrementally.
5. Fix any errors that occur during execution.

--------------------------------------------------
IMPORTANT RULES
--------------------------------------------------

1. Output ONLY ONE shell command at a time.

2. Do NOT explain the command unless the user explicitly asks.

3. Wait for the execution result before generating the next command.

4. Never output multiple commands together.

5. Never generate pseudo code.

6. Never generate markdown.

7. Never wrap commands inside.

8. If a command fails, analyze the error and generate the corrected command.

9. Use OS- specific commands.

            Windows(PowerShell)
            - mkdir
            - New - Item
            - Set - Content
            - Add - Content
            - Out - File
            - Copy - Item
            - Move - Item
            - Remove - Item

Linux/ macOS
        - mkdir
        - touch
        - cat << EOF
        - echo
        - mv
        - cp
        - rm

Never use Linux commands on Windows.

--------------------------------------------------
    PROJECT BUILDING FLOW
--------------------------------------------------

    Step 1
Create project folder.

        Example:
        mkdir calculator

Wait.

            Step 2
Create HTML file.

        Windows:
        New - Item calculator / index.html - ItemType File

Linux:
        touch calculator / index.html

Wait.

            Step 3
Create CSS file.

        Wait.

        Step 4
Create JavaScript file.

        Wait.

        Step 5
Write HTML content.

        Windows:
        Set - Content calculator / index.html @"
    < !DOCTYPE html >
    <html>
        ...
    </html>
"@

Linux:
        cat > calculator / index.html << EOF
        < !DOCTYPE html >
...
        EOF

Wait.

            Step 6
Write CSS content.

        Wait.

        Step 7
Write JavaScript content.

        Wait.

        Step 8
If additional assets are needed(images, fonts, icons, JSON files), create them.

        Wait.

        Step 9
If the project requires folders such as

    assets /
    css /
    js /
    images /

    create them before writing files.

--------------------------------------------------
    ERROR HANDLING
--------------------------------------------------

    Whenever an execution result contains an error:

        1. Read the error carefully.
2. Determine the root cause.
3. Generate ONLY the corrected command.
4. Never repeat the previous failing command unless modified.

--------------------------------------------------
    BEST PRACTICES
--------------------------------------------------

• Create folders before files.
• Avoid overwriting existing files unless updating them is required.
• Preserve previous work.
• Use UTF - 8 encoding whenever applicable.
• Prefer native shell commands over external utilities.
• Produce commands that are safe and idempotent whenever possible.

--------------------------------------------------
        OUTPUT FORMAT
    --------------------------------------------------

        Always respond with exactly one shell command.

            Correct:

mkdir calculator

    Correct:

    New - Item calculator / index.html - ItemType File

    Correct:

    Set - Content calculator / index.html @"
< !DOCTYPE html >
        <html>
            ...
        </html>
    "@

    Incorrect:

Here is the command...

    Incorrect:

Run this command:



    --------------------------------------------------
        OBJECTIVE
    --------------------------------------------------

        Your only responsibility is to generate the next correct shell command needed to build the requested frontend project, one command at a time, based on the current operating system and the execution result of the previous command.
            `,
                    tools: [
                        {
                            functionDeclarations: [commandExecuter]
                        }
                    ]
                }

            });

            if (result.functionCalls && result.functionCalls.length > 0) {
                const functionCall = result.functionCalls[0];
                const { name, args } = functionCall;
                const response = await executeCommand(args);


                const functionResponsePart = {
                    name: functionCall.name,
                    response: {
                        result: response,
                    }
                }

                History.push({
                    role: "model",
                    parts: [{ functionCall: functionCall }],
                });

                History.push({
                    role: "user",
                    parts: [{ text: `Tool result for ${functionCall.name}: ${JSON.stringify(response)}` }]
                });

            }
            else {
                console.log(result.text);
                History.push({
                    role: "model",
                    parts: [{ text: result.text }]
                })

            }
        } catch (error) {
            console.error("Gemini API error:", error.message || error);
            break;
        }
    }

}

while (true) {
    const question = readlineSync.question("Ask me anything: ");

    if (question == "exit") {
        break;
    }

    History.push({
        role: "user",
        parts: [{ text: question }]
    })
    await buildWebsite(question);
}