import { GoogleGenAI, Type } from "@google/genai";

// Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const enhancePoem = async (text: string, context: string = "melancholic, romantic, gothic") => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Enhance the following text as a poet from the "Tortured Poets Department". 
                 Style: ${context}. 
                 Input text: "${text}"`,
      config: {
        systemInstruction: "You are a master of melancholic and academic poetry, inspired by Lord Byron, Virginia Woolf, and modern moody lyricism. Keep it brief, intense, and evocative.",
        temperature: 0.8,
      }
    });
    // Access the text property directly from the response object.
    return response.text;
  } catch (error) {
    console.error("AI enhancement failed:", error);
    return text;
  }
};

export const getPoeticInspiration = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Give me a single, powerful poetic line or prompt about: ${prompt}`,
      config: {
        systemInstruction: "You are a moody, brilliant, and tortured poet. Your words should feel like a punch to the gut or a cold wind.",
        temperature: 0.9,
      }
    });
    // Access the text property directly from the response object.
    return response.text;
  } catch (error) {
    console.error("AI inspiration failed:", error);
    return "The silence here is heavy with words never spoken.";
  }
};

export const categorizePoem = async (text: string, existingCategories: string[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this poem and decide which category it fits best. 
                 Existing categories: ${existingCategories.join(', ')}.
                 If it doesn't fit these, suggest a single new one-word category name.
                 Return ONLY the category name.
                 
                 Poem: "${text}"`,
      config: {
        systemInstruction: "You are a literary critic specializing in categorization. You return exactly one word representing the genre or mood of the poetry provided.",
        temperature: 0.5,
      }
    });
    // Access the text property directly from the response object.
    return response.text?.trim() || "Uncategorized";
  } catch (error) {
    console.error("AI categorization failed:", error);
    return "Miscellaneous";
  }
};