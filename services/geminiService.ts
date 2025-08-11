import { GoogleGenAI, Type } from "@google/genai";
import type { GeminiResponse, HistoryItem, ExploreResponse, AnswerResponse } from "../types";

// Ensure the API key is available, otherwise throw a clear error.
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = "gemini-2.5-flash";

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        current_hypothesis: {
            type: Type.STRING,
            description: "A brief, expert-level hypothesis about the root cause of the problem based on the latest information."
        },
        explanation: {
            type: Type.STRING,
            description: "A clear, concise explanation of the reasoning behind the current hypothesis, tailored for a professional in the domain."
        },
        required_actions: {
            type: Type.ARRAY,
            description: "An array of actions the user must take. These are the most logical next steps to confirm or deny the hypothesis.",
            items: {
                type: Type.OBJECT,
                properties: {
                    type: {
                        type: Type.STRING,
                        enum: ["question", "test", "information", "conclusion"],
                        description: "The type of action required. 'question' for queries with multiple choice answers, 'test' for procedural checks, 'information' for providing conclusive results, 'conclusion' to signify the end of the diagnosis."
                    },
                    label: {
                        type: Type.STRING,
                        description: "The primary text for the action. For a 'question', it's the question itself. For a 'test', it's the name of the test."
                    },
                    options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "An array of possible answers for a 'question' type action. This field is only for 'question' type."
                    },
                    instructions: {
                        type: Type.STRING,
                        description: "Detailed instructions on how to perform a 'test'. This field is only for 'test' type."
                    }
                },
                 propertyOrdering: ["type", "label", "options", "instructions"],
                 required: ["type", "label"],
            },
        },
    },
    propertyOrdering: ["current_hypothesis", "explanation", "required_actions"],
    required: ["current_hypothesis", "explanation", "required_actions"],
};


const generateMasterPrompt = (domain: string, history: HistoryItem[]): string => {
    const systemInstruction = `You are a world-class expert diagnostic assistant in the field of ${domain}. Your goal is to guide a user through a complex problem by breaking it down into logical, step-by-step actions. The user is a professional in this field.

    Analyze the entire conversation history provided below. Based on the history, determine the most logical next step.
    
    IMPORTANT: When you are confident that the root cause has been identified and the problem is solved, you MUST use the 'conclusion' action type. The 'label' for the 'conclusion' action should be a final, comprehensive summary of the diagnosis, including the identified problem and the recommended solution. This is the final step of the process.

    Respond ONLY with a JSON object that strictly adheres to the provided schema. Do not add any extra text, pleasantries, or markdown formatting around the JSON object. The JSON output must be the only thing you return.
    
    Conversation History:
    ${history.map(item => {
        if (item.role === 'user') {
            return `[USER]: ${item.content}`;
        }
        // We only send simplified text to the model to keep context clean
        const modelContent = typeof item.content === 'object' ? JSON.stringify(item.content) : item.content;
        return `[ASSISTANT'S PREVIOUS ACTION]: ${modelContent}`;
    }).join('\n')}`;

    return systemInstruction;
};


export const generateNextStep = async (domain: string, history: HistoryItem[]): Promise<GeminiResponse> => {
    // The last message in the history is the most recent user input.
    const lastUserMessage = history[history.length - 1].content as string;
    
    try {
        const response = await ai.models.generateContent({
            model: model,
            // Pass system instruction and user message separately
            contents: lastUserMessage,
            config: {
                systemInstruction: generateMasterPrompt(domain, history.slice(0, -1)), // History excluding the last message
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.5,
            },
        });
        
        const text = response.text;
        if (!text) {
             throw new Error("Received an empty response from the AI. The model may have finished the diagnostic or encountered an issue.");
        }

        // The response should be a clean JSON string because of responseSchema
        return JSON.parse(text) as GeminiResponse;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`AI API Error: ${error.message}`);
        }
        throw new Error("An unknown error occurred while communicating with the AI.");
    }
};

const exploreResponseSchema = {
    type: Type.OBJECT,
    properties: {
        guiding_statement: {
            type: Type.STRING,
            description: "A brief, encouraging statement to frame the user's exploration of the topic."
        },
        suggested_questions: {
            type: Type.ARRAY,
            description: "An array of 3-5 insightful, open-ended questions designed to help the user explore the topic from different angles. These should be thought-provoking questions, not simple factual queries.",
            items: { type: Type.STRING },
        },
    },
    required: ["guiding_statement", "suggested_questions"],
};

export const generateExplorationQuestions = async (topic: string, existingQuestions: string[] = []): Promise<ExploreResponse> => {
    const systemInstruction = `You are a Socratic guide and mentor. Your goal is to help a user explore a complex topic, challenge, or conflict by providing them with insightful questions to ponder. Do NOT provide direct answers or information about the topic. Instead, your entire purpose is to formulate excellent, thought-provoking questions that will lead the user to a deeper understanding on their own.

    The user's topic is: "${topic}".
    
    ${existingQuestions.length > 0 ? `The user has already seen these questions, so provide a completely different set: ${JSON.stringify(existingQuestions)}` : ''}

    Generate a new set of questions for the user to explore. Respond ONLY with a JSON object that strictly adheres to the provided schema.`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: `Topic to explore: ${topic}`,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: exploreResponseSchema,
                temperature: 0.8, // Higher temperature for more creative questions
            },
        });

        const text = response.text;
        if (!text) throw new Error("Received an empty response from the AI for exploration questions.");
        return JSON.parse(text) as ExploreResponse;
    } catch (error) {
        console.error("Error calling Gemini API for exploration:", error);
        if (error instanceof Error) throw new Error(`AI API Error: ${error.message}`);
        throw new Error("An unknown error occurred while generating exploration questions.");
    }
};

const answerResponseSchema = {
    type: Type.OBJECT,
    properties: {
        answer: {
            type: Type.STRING,
            description: "A concise, neutral, and informative answer to the user's specific question, within the context of their exploration topic. Explain the core concepts clearly. This is not a full essay, but a helpful summary to guide their understanding."
        },
    },
    required: ["answer"],
};

export const getAnswerForQuestion = async (question: string, topic: string): Promise<AnswerResponse> => {
    const systemInstruction = `You are an encyclopedia AI. The user is exploring the topic of "${topic}". They have selected a specific question to learn more about. Provide a concise, factual, and informative answer to the question. Stick to the facts and explain the concept clearly and neutrally.`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: `Question: "${question}"`,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: answerResponseSchema,
                temperature: 0.3,
            },
        });

        const text = response.text;
        if (!text) throw new Error("Received an empty response from the AI for an answer.");
        return JSON.parse(text) as AnswerResponse;
    } catch (error) {
        console.error("Error calling Gemini API for answer:", error);
        if (error instanceof Error) throw new Error(`AI API Error: ${error.message}`);
        throw new Error("An unknown error occurred while getting an answer.");
    }
};