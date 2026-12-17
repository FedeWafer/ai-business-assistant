import api from "./api"
import type { RequestAnalysis } from "../types/requestAnalysis";

import type {
    BusinessRequest,
    CreateRequestDto,
    UpdateRequestDto
} from "../types/request";



export const requestsService = {
    async getAll(): Promise<BusinessRequest[]>{
        const response = await api.get<BusinessRequest[]>("/requests");
        return response.data;
    },


    async getById(id: string): Promise<BusinessRequest> {
        const response = await api.get<BusinessRequest>(`/requests/${id}`);
        return response.data;
    },


    async create(data: CreateRequestDto): Promise<BusinessRequest> {
        const response = await api.post<BusinessRequest>("/requests", data);
        return response.data
    },  



      async update(
    id: string,
    data: UpdateRequestDto
  ): Promise<BusinessRequest> {
    const response = await api.put<BusinessRequest>(
      `/requests/${id}`,
      data
    );
    return response.data;
  },


  async analyze(id: string): Promise<RequestAnalysis> {
    const response = await api.post<RequestAnalysis>(    
      `/requests/${id}/analyze`
    );

    return response.data;
  },

  async getAnalyses(id: string): Promise<RequestAnalysis[]>{
    const response = await api.get<RequestAnalysis[]>(
      `/requests/${id}/analyses`
    );
    return response.data;
  },
  
  async delete(id: string): Promise<void> {
    await api.delete(`/requests/${id}`);
  },

  async getUrgentCount(): Promise<{ total: number }> {
    const response = await api.get<{ total: number }>("/requests/urgent-count");
    return response.data
  }
};
