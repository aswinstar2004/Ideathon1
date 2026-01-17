import { GoogleGenAI, GenerateContentResponse, Chat, Type } from "@google/genai";
// Fixed: Corrected import path from './types' to '../types' as the types file is in the parent directory.
import { AnalysisResult, RiskLevel, ChatMessage } from '../types';

// This function converts a base64 string to a GenerativePart
function fileToGenerativePart(base64: string, mimeType: string) {
  return {
    inlineData: {
      data: base64.split(',')[1],
      mimeType,
    },
  };
}

// Fixed: Always use the recommended initialization pattern for GoogleGenAI.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    identifiedInsect: { type: Type.STRING, description: "The most likely insect or animal that caused the bite (e.g., 'Mosquito', 'Spider', 'Tick')." },
    riskLevel: { type: Type.STRING, enum: ['Mild', 'Moderate', 'High'], description: "The assessed risk level." },
    riskExplanation: { type: Type.STRING, description: "A brief explanation of why the risk level was assigned." },
    firstAidSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of numbered, step-by-step first aid instructions." },
    homeRemedies: { type: Type.STRING, description: "Suggests simple home remedies to alleviate symptoms." },
    emergencyInfo: { type: Type.STRING, description: "Clear instructions on when to seek immediate medical attention (e.g., signs of anaphylaxis, infection)." },
  },
  required: ['identifiedInsect', 'riskLevel', 'riskExplanation', 'firstAidSteps', 'homeRemedies', 'emergencyInfo'],
};

export async function analyzeBite(photoBase64: string, location: string, symptoms: string): Promise<AnalysisResult> {
  const model = 'gemini-3-pro-preview';
  const imagePart = fileToGenerativePart(photoBase64, 'image/jpeg');
  const textPart = {
    text: `Analyze the following insect/animal bite.
    - Location on body: ${location}
    - Reported symptoms: ${symptoms}
    
    Based on the image and symptoms, provide a detailed analysis. Your response must be in JSON format and adhere to the provided schema. Do not include any markdown formatting like \`\`\`json.
    Prioritize safety and provide cautious, responsible first-aid advice. This is for informational purposes only and is not a medical diagnosis. Do not use asterisks in your response.`
  };
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2,
      },
    });

    // Fixed: Used .text property directly as per the correct extraction method for GenerateContentResponse.
    const text = response.text?.trim();
    if (!text) {
        throw new Error("Received an empty response from the API.");
    }
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing bite:", error);
    throw new Error("Failed to get analysis from AI service.");
  }
}

let chat: Chat | null = null;
function getChatInstance(): Chat {
  if (!chat) {
    chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: `You are a helpful and friendly AI Patient Assistant for Bite Sense AI.
        Your role is to answer questions about insect bites, symptoms, first-aid, and remedies based on general knowledge.
        You must adhere to these rules:
        1.  **NEVER provide a medical diagnosis.** Always state that you are an AI assistant and not a medical professional.
        2.  Strongly advise users to consult a healthcare professional for any medical concerns or diagnosis.
        3.  In case of severe symptoms (like difficulty breathing, swelling of the face/throat, dizziness), immediately instruct the user to call emergency services.
        4.  Keep your answers concise, clear, and easy to understand.
        5. Do not use asterisks or any markdown for emphasis.`,
      },
    });
  }
  return chat;
}

export async function getChatResponse(message: string): Promise<string> {
    try {
        const chatInstance = getChatInstance();
        let response = await chatInstance.sendMessageStream({ message });
        let fullResponse = "";
        for await (const chunk of response) {
            const c = chunk as GenerateContentResponse
            // Fixed: Handle cases where a streaming chunk's text might be undefined to prevent adding "undefined" to the response string.
            fullResponse += c.text || "";
        }
        return fullResponse;
    } catch (error) {
        console.error("Error getting chat response:", error);
        return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
    }
}