import { GoogleGenAI, Type } from "@google/genai";
import { PatternLevel, ShapeType, ColorType } from '../types';

const createClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const generatePatternWithAI = async (difficulty: string): Promise<PatternLevel | null> => {
  const ai = createClient();
  if (!ai) {
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a single pattern sequence for a K-2 math student. 
      Difficulty: ${difficulty}. 
      Use only these shapes: circle, square, triangle, star, heart, diamond.
      Use only these colors: red, blue, green, yellow, purple, orange.
      The sequence must have exactly 6 items.
      Specify which indices (0-5) should be hidden (missing) for the student to solve.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sequence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  shape: { type: Type.STRING, enum: Object.values(ShapeType) },
                  color: { type: Type.STRING, enum: Object.values(ColorType) },
                },
                required: ["shape", "color"]
              }
            },
            targetIndices: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
            },
            ruleDescription: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      let text = response.text;
      // Strip markdown code blocks if present
      if (text.startsWith('```')) {
        text = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');
      }
      
      const data = JSON.parse(text);
      
      // Validation
      if (!data.sequence || !Array.isArray(data.sequence) || data.sequence.length !== 6) {
        console.warn("Invalid sequence length or missing sequence");
        return null;
      }

      // Ensure target indices are valid numbers within bounds
      const validIndices = (data.targetIndices || [])
        .filter((i: any) => typeof i === 'number' && i >= 0 && i < 6);
      
      if (validIndices.length === 0) {
        // Fallback: hide the last item
        validIndices.push(5);
      }

      // Hydrate IDs
      const sequence = data.sequence.map((item: any, index: number) => ({
        ...item,
        id: `ai-gen-${Date.now()}-${index}`
      }));

      return {
        sequence,
        targetIndices: validIndices,
        ruleDescription: data.ruleDescription || "Complete the pattern",
        difficulty: difficulty as any
      };
    }
    return null;
  } catch (e) {
    console.error("Failed to generate pattern", e);
    return null;
  }
};

export const getAIHint = async (pattern: PatternLevel): Promise<string> => {
  const ai = createClient();
  if (!ai) return "Look closely at the colors and shapes repeating!";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `A 6-year-old student is stuck on this pattern: ${pattern.ruleDescription}. 
      The sequence is: ${JSON.stringify(pattern.sequence.map(s => `${s.color} ${s.shape}`))}.
      Give a very short, encouraging hint (max 1 sentence) to help them find the next item. 
      Don't give the answer directly, just guide them. 
      Use simple words.`,
    });
    return response.text || "Try saying the pattern out loud!";
  } catch (e) {
    return "Look for the repeating part!";
  }
};
