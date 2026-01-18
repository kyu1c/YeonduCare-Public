const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

async function testModel(modelName) {
    console.log(`\n--- Testing model: '${modelName}' ---`);
    try {
        const model = genAI.getGenerativeModel({
            model: modelName,
        });

        const result = await model.generateContent("Hello, are you working?");
        console.log(`SUCCESS: ${modelName}`);
        console.log(result.response.text());
        return true;
    } catch (e) {
        console.log(`FAILED: ${modelName}`);
        console.log(`Error: ${e.message}`);
        return false;
    }
}

async function runTests() {
    // Try models found in the list that might be good candidates
    await testModel("gemini-2.0-flash-lite");
    await testModel("gemini-flash-latest");
}

runTests();
