export type RequestPriority = "low" | "medium" | "high" | "urgent";

export interface RequestAnalysis {
  id: string;
  organization_id: string;
  request_id: string;
  category: string;
  priority: RequestPriority;
  intent: string;
  summary: string;
  missing_information: string[];
  suggested_reply: string;
  created_at: string;
}
