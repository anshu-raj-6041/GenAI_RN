import { GoogleGenAI } from "@google/genai";
import 'dotenv/config'
import readlineSync from 'readline-sync';

const ai = new GoogleGenAI({});

async function main() {
    const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        history: [],
        // config: {
        //     systemInstruction: `You are a Coding Tutor`
        // },
    });

    while (true) {
        const question = readlineSync.question("Ask me Question: ");

        if (question == "exit") {
            break;
        }

        const response = await chat.sendMessage({
            message: question
        })
        console.log("Response: ", response.text);

    }
}

await main();

// const ai = new GoogleGenAI({
// });

// const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     // config: {
//     //     systemInstruction: `Current user name is Anshu. Today Date is ${new Date()}`,
//     // },
//     contents: "What is capital of India"
// });

// console.log(response.text);