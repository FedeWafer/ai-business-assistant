import axios from "axios";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL;

export interface AnalyzeRequestInput {
  subject: string;
  message: string;
  contact_name: string;
}

export interface AnalyzeRequestOutput {
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  intent: string;
  summary: string;
  missing_information: string[];
  suggested_reply: string;
}

export async function analyzeRequestWithAI(
  data: AnalyzeRequestInput,
): Promise<AnalyzeRequestOutput> {
  try {
    const response = await axios.post<AnalyzeRequestOutput>(
      `${AI_SERVICE_URL}/api/analyze`,
      data,
      { timeout: 30000 },
    );

    return response.data;
  } catch (error) {
    console.error("Errore durante la comunicazione con AI Service:", error);
    throw new Error("Impossibile analizzare la richiesta con AI.");
  }
}
