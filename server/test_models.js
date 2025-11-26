import { GoogleGenerativeAI } from "@google/generative-ai";
import 'dotenv/config';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    const models = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-001",
        "gemini-pro",
        "gemini-1.0-pro",
        "gemini-1.5-pro"
    ];

    for (const modelName of models) {
        console.log(`Testing ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            await model.generateContent("Test");
            console.log(`SUCCESS: ${modelName} works!`);
            return; // Exit on first success
        } catch (error) {
            console.log(`FAILED ${modelName}: ${error.message.split('\n')[0]}`);
        }
    }
}

test();
