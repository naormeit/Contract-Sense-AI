
import { GoogleGenAI, Type } from "@google/genai";
import { ContractAnalysis } from "../types";

export async function analyzeContract(
  contractText: string,
  jurisdiction: string
): Promise<ContractAnalysis> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const systemInstruction = `You are an AI contract analysis assistant designed to help founders, freelancers, and small business owners understand contracts. 
You do NOT provide legal advice. You provide informational assistance only.
Use cautious, professional language. 
Avoid absolute claims such as "illegal" or "always enforceable."
If jurisdictional uncertainty exists, explicitly state it.
Prefer clarity over verbosity.`;

  const prompt = `
    Objectives:
    Break the contract into individual clauses or sections.
    For each clause:
    - Identify type (e.g., payment, termination, liability, indemnity, IP, confidentiality, non-compete, governing law, dispute resolution, renewal, warranties).
    - Assess risk (Low / Medium / High) from the signer’s perspective.
    - Identify which party the clause favors.
    - Explain the clause in simple, plain English for a non-lawyer.
    - For every Medium or High risk clause:
        * Clearly explain why the clause is risky.
        * Suggest a safer alternative clause written in neutral legal language.
        * Provide one practical negotiation tip.

    Input Details:
    Jurisdiction: ${jurisdiction}
    Full Contract Text:
    ${contractText}

    Return the analysis in STRICT JSON format matching the schema provided.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      temperature: 0.1,
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.OBJECT,
            properties: {
              overall_risk: { 
                type: Type.STRING,
                description: "Must be 'Low', 'Medium', or 'High'"
              },
              key_concerns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Short bullet points highlighting the most significant risks."
              }
            },
            required: ["overall_risk", "key_concerns"]
          },
          clauses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                clause_number: { type: Type.NUMBER },
                clause_type: { type: Type.STRING },
                risk_level: { type: Type.STRING },
                favored_party: { type: Type.STRING },
                original_text: { type: Type.STRING },
                plain_english_explanation: { type: Type.STRING },
                risk_reason: { type: Type.STRING },
                suggested_revision: { type: Type.STRING },
                negotiation_tip: { type: Type.STRING }
              },
              required: ["clause_number", "clause_type", "risk_level", "favored_party", "original_text", "plain_english_explanation"]
            }
          },
          disclaimer: { 
            type: Type.STRING,
            description: "Must include: 'This analysis is for informational purposes only and does not constitute legal advice.'"
          }
        },
        required: ["summary", "clauses", "disclaimer"]
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    const result = JSON.parse(text);
    return result as ContractAnalysis;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Invalid response format from AI. Please try again with a different portion of the contract.");
  }
}
