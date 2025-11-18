
import { GoogleGenAI } from "@google/genai";
import { ExerciseSection } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("Gemini API key is not set. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const flash = 'gemini-2.5-flash';
const pro = 'gemini-2.5-pro';

async function generateWithGemini(model: string, prompt: string): Promise<string> {
    if (!API_KEY) {
        return "API Key not configured. Please check your environment variables.";
    }
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "An error occurred while contacting the Gemini API.";
    }
}

export const geminiService = {
  generateAnswerKey: (section: ExerciseSection): Promise<string> => {
    const prompt = `You are a Spanish teacher creating an answer key. Provide the answers for the following exercises. Be concise and clear. For fill-in-the-blank, just provide the correct word.
    
    Section Title: "${section.title}"
    Instructions: "${section.instructions}"
    Exercises:
    ${section.exercises.map((ex, i) => `${i + 1}. ${ex}`).join('\n')}
    
    Provide the answer key below:`;
    return generateWithGemini(pro, prompt);
  },

  generateImagePrompts: (section: ExerciseSection): Promise<string> => {
    const prompt = `You are a creative classroom assistant helping a Spanish teacher design picture prompts for a matching activity.

Section Title: "${section.title}"
Instructions: "${section.instructions}"
Descriptions to match:
${section.exercises.map((ex, i) => `${i + 1}. ${ex}`).join('\n')}

For each of the following image labels, provide a short, vivid description (in English) that an artist could use to create or search for an image. Keep descriptions under 35 words and mention relevant cultural details when appropriate.
Labels: ${section.images?.map(img => img.label).join(', ')}

Return ONLY a JSON array where every object has the shape {"label": "a", "description": "..."}. Ensure labels exactly match the provided list.`;

    return generateWithGemini(pro, prompt);
  },

  generateTalkingPoints: (title: string, content: string): Promise<string> => {
    const prompt = `You are a teaching assistant. For the lesson slide titled "${title}" with the content "${content}", generate 3-4 concise talking points or engaging questions for the teacher to use in the classroom. Format as a bulleted list.`;
    return generateWithGemini(flash, prompt);
  },

  summarizeForBoard: (title: string, content: string): Promise<string> => {
    const prompt = `You are a helpful assistant. The following text is for a classroom presentation slide titled "${title}". The content is too long. Summarize it into key bullet points (max 4). Keep it concise and easy to read from a distance.

    Original Content:
    "${content}"

    Summarized Content:`;
    return generateWithGemini(flash, prompt);
  },
};
