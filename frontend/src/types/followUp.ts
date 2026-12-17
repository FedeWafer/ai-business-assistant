export type FollowUpStatus = "pending" | "completed" | "cancelled";

export interface FollowUp {
  id: string;
  organization_id: string;
  request_id: string;
  title: string;
  description: string | null;
  due_at: string;
  status: FollowUpStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateFollowUpDto {
  request_id: string;
  title: string;
  description?: string | null;
  due_at: string;
}

export interface UpdateFollowUpDto {
  title?: string;
  description?: string | null;
  due_at?: string;
  status?: FollowUpStatus;
}