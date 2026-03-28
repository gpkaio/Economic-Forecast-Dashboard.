import { GoogleGenAI, Type } from "@google/genai";
import { TrendData } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface EconomicInsight {
  summary: string;
  keyRisks: string[] | {
    risk: string;
    impact: string;
    actionableStep: string;
  }[];
  opportunities: string[] | {
    opportunity: string;
    potential: string;
    actionableStep: string;
  }[];
  recommendation: string;
  verificationStatus: "verified" | "unverified";
  confidenceScore: number;
}

export async function getEconomicInsights(data: any, aggregatedInfo?: string, isPro: boolean = false): Promise<EconomicInsight> {
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  
  let riskSchema: any = { type: Type.ARRAY, items: { type: Type.STRING } };
  let opportunitySchema: any = { type: Type.ARRAY, items: { type: Type.STRING } };
  
  let riskPrompt = "key risks (as a list of strings)";
  let opportunityPrompt = "opportunities (as a list of strings)";

  if (isPro) {
    riskSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          risk: { type: Type.STRING },
          impact: { type: Type.STRING },
          actionableStep: { type: Type.STRING },
        },
        required: ["risk", "impact", "actionableStep"],
      },
    };
    opportunitySchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          opportunity: { type: Type.STRING },
          potential: { type: Type.STRING },
          actionableStep: { type: Type.STRING },
        },
        required: ["opportunity", "potential", "actionableStep"],
      },
    };
    riskPrompt = "detailed key risks with impact analysis and specific actionable steps for each";
    opportunityPrompt = "detailed opportunities with potential analysis and specific actionable steps for each";
  }

  const prompt = `Analyze the following economic forecast data and provide a professional summary, ${riskPrompt}, ${opportunityPrompt}, and a strategic recommendation.
  
  Current Date: ${currentDate}
  ${aggregatedInfo ? `Aggregated Context: ${aggregatedInfo}` : ''}
  
  Data: ${JSON.stringify(data)}
  
  Format the response as JSON. Include a confidence score (0-100) and set verificationStatus to "verified" if the data is consistent.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyRisks: riskSchema,
            opportunities: opportunitySchema,
            recommendation: { type: Type.STRING },
            verificationStatus: { type: Type.STRING, enum: ["verified", "unverified"] },
            confidenceScore: { type: Type.NUMBER },
          },
          required: ["summary", "keyRisks", "opportunities", "recommendation", "verificationStatus", "confidenceScore"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error fetching economic insights:", error);
    return {
      summary: "Unable to generate insights at this time. Please check your data or try again later.",
      keyRisks: ["Data analysis failure"],
      opportunities: ["Manual review required"],
      recommendation: "Consult with a financial advisor.",
      verificationStatus: "unverified",
      confidenceScore: 0,
    };
  }
}

export interface RegionalData {
  region: string;
  gdp: string;
  employment: string;
  povertyRate: string;
  summary: string;
  sources: string[];
  netCashFlow?: string;
  employmentNumbers?: string;
  povertyLine?: string;
  survivorLine?: {
    underLivable: string;
    overLivable: string;
  };
}

export interface RegionalPrediction {
  forecast: string;
  growthProjection: string;
  riskLevel: "Low" | "Medium" | "High";
  keyDrivers: string[];
}

export async function getRegionalData(region: string): Promise<RegionalData> {
  const prompt = `Fetch the latest economic data for the region: ${region}. 
  Include current GDP growth rate, employment rate, and poverty rate. 
  Also include:
  1. Net cash flow (national level)
  2. Total employment numbers
  3. Normal poverty line (monetary value)
  4. Survivor line analysis: Predict how many people have a livable wage based on government data. Provide two numbers: those under the livable wage line and those over it.
  
  Provide a brief summary of the regional economic outlook.
  Format the response as JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            region: { type: Type.STRING },
            gdp: { type: Type.STRING },
            employment: { type: Type.STRING },
            povertyRate: { type: Type.STRING },
            summary: { type: Type.STRING },
            sources: { type: Type.ARRAY, items: { type: Type.STRING } },
            netCashFlow: { type: Type.STRING },
            employmentNumbers: { type: Type.STRING },
            povertyLine: { type: Type.STRING },
            survivorLine: {
              type: Type.OBJECT,
              properties: {
                underLivable: { type: Type.STRING },
                overLivable: { type: Type.STRING },
              },
              required: ["underLivable", "overLivable"],
            },
          },
          required: ["region", "gdp", "employment", "povertyRate", "summary", "sources", "netCashFlow", "employmentNumbers", "povertyLine", "survivorLine"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error fetching regional data:", error);
    return {
      region,
      gdp: "N/A",
      employment: "N/A",
      povertyRate: "N/A",
      summary: "Unable to fetch regional data at this time.",
      sources: [],
      netCashFlow: "N/A",
      employmentNumbers: "N/A",
      povertyLine: "N/A",
      survivorLine: {
        underLivable: "N/A",
        overLivable: "N/A",
      },
    };
  }
}

export async function getRegionalPrediction(region: string, data: RegionalData): Promise<RegionalPrediction> {
  const prompt = `Based on the following economic data for ${region}, provide a strategic 12-month forecast.
  
  Data: ${JSON.stringify(data)}
  
  Provide a detailed forecast, a growth projection (e.g., "+2.5%"), a risk level (Low, Medium, High), and 3-4 key drivers for this outlook.
  Format the response as JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            forecast: { type: Type.STRING },
            growthProjection: { type: Type.STRING },
            riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            keyDrivers: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["forecast", "growthProjection", "riskLevel", "keyDrivers"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating regional prediction:", error);
    return {
      forecast: "Unable to generate a forecast at this time.",
      growthProjection: "N/A",
      riskLevel: "Medium",
      keyDrivers: ["Data analysis failure"],
    };
  }
}

export interface GlobalTrendInsight {
  category: 'Emerging Markets' | 'Established Economies' | 'Risk Factors';
  region: string;
  driver: string;
  prediction: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface GlobalTrendsAnalysis {
  summary: string;
  insights: GlobalTrendInsight[];
}

export async function getGlobalTrendsAnalysis(data: TrendData[]): Promise<GlobalTrendsAnalysis> {
  const prompt = `Analyze the following global economic trends data and provide insights into regional economic growth drivers and predict future trade volume shifts.
  
  Data: ${JSON.stringify(data)}
  
  Categorize each insight into one of three categories: 'Emerging Markets', 'Established Economies', or 'Risk Factors'.
  For each insight, include the region, the primary growth driver, a prediction for future trade volume shifts, and the potential impact level (High, Medium, Low).
  Provide a high-level summary of the global outlook.
  
  Format the response as JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, enum: ['Emerging Markets', 'Established Economies', 'Risk Factors'] },
                  region: { type: Type.STRING },
                  driver: { type: Type.STRING },
                  prediction: { type: Type.STRING },
                  impact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                },
                required: ["category", "region", "driver", "prediction", "impact"],
              },
            },
          },
          required: ["summary", "insights"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error fetching global trends analysis:", error);
    return {
      summary: "Unable to analyze global trends at this time.",
      insights: [],
    };
  }
}

export interface PredictionVerification {
  status: "correct" | "incorrect" | "pending";
  explanation: string;
  confidence: number;
}

export async function verifyPrediction(prediction: string): Promise<PredictionVerification> {
  const prompt = `Verify the following economic prediction against current real-world data and trends.
  
  Prediction: "${prediction}"
  
  Determine if the prediction is likely correct, incorrect, or if it's too early to tell (pending).
  Provide a brief explanation and a confidence score (0-100).
  Format the response as JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ["correct", "incorrect", "pending"] },
            explanation: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
          },
          required: ["status", "explanation", "confidence"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error verifying prediction:", error);
    return {
      status: "pending",
      explanation: "Unable to verify prediction at this time.",
      confidence: 0,
    };
  }
}
