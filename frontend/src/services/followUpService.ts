import api from "./api"
import type {
  FollowUp,
  CreateFollowUpDto,
  UpdateFollowUpDto,
} from "../types/followUp";

const followUpService = {
  async getAll(): Promise<FollowUp[]> {
    const response = await api.get<FollowUp[]>("/follow-ups");
    return response.data;
  },

  async getById(id: string): Promise<FollowUp> {
    const response = await api.get<FollowUp>(`/follow-ups/${id}`);
    return response.data;
  },

  async create(data: CreateFollowUpDto): Promise<FollowUp> {
    const response = await api.post<FollowUp>("/follow-ups", data);
    return response.data;
  },

  async update(id: string, data: UpdateFollowUpDto): Promise<FollowUp> {
    const response = await api.put<FollowUp>(`/follow-ups/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/follow-ups/${id}`);
  },
};

export default followUpService;
