export type RequestStatus =
  | "new"
  | "in_progress"
  | "waiting"
  | "converted"
  | "rejected";

export type RequestSource = "manual" | "website" | "email" | "phone" | "other";

export interface BusinessRequest {
  id: string;
  organization_id: string;
  customer_id: string | null;
  contact_name: string;
  contact_email: string | null;
  subject: string;
  message: string;
  source: RequestSource;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateRequestDto {
  customer_id?: string | null;
  contact_name: string;
  contact_email?: string;
  subject: string;
  message: string;
  source?: RequestSource;
  status?: RequestStatus;
}

export type UpdateRequestDto = Partial<CreateRequestDto>;
