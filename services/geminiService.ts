import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SituationReport, ThreatLevel } from "../types";

// Helper to remove data URL prefix
const stripBase64Prefix = (dataUrl: string) => {
  return dataUrl.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');
};

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    threatLevel: {
      type: Type.STRING,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      description: "The overall threat level based on the visual evidence.",
    },
    detectedObjects: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of potentially relevant objects (people, vehicles, weapons, equipment) detected.",
    },
    assessment: {
      type: Type.STRING,
      description: "A brief tactical assessment of the situation visible in the frame (max 2 sentences).",
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 actionable tactical recommendations.",
    },
  },
  required: ["threatLevel", "detectedObjects", "assessment", "recommendations"],
};

export const analyzeFrame = async (base64Image: string): Promise<SituationReport> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imageData = stripBase64Prefix(base64Image);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageData
            }
          },
          {
            text: `You are Sentinel AI, a military-grade automated surveillance system. 
            Analyze this video frame for potential security threats, unauthorized personnel, weapons, or suspicious activity.
            If the image is just a person sitting at a computer, treat it as "Standard Operator" (Low Threat) but still analyze the environment.
            Be concise and use tactical terminology.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are a tactical defense AI. Output purely structured JSON data."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    
    return {
      timestamp: new Date().toLocaleTimeString(),
      threatLevel: data.threatLevel as ThreatLevel,
      detectedObjects: data.detectedObjects || [],
      assessment: data.assessment || "Analysis inconclusive.",
      recommendations: data.recommendations || ["Continue monitoring."]
    };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback in case of error
    return {
      timestamp: new Date().toLocaleTimeString(),
      threatLevel: ThreatLevel.LOW,
      detectedObjects: [],
      assessment: "System connection interrupted. Unable to process frame.",
      recommendations: ["Check network connection.", "Retry analysis."]
    };
  }
};