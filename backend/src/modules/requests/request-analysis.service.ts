import { pool } from "../../config/database.js";
import type { AnalyzeRequestOutput } from "./ai.service.js";

export const requestAnalysisService = {
  async create(
    requestId: string,
    organizationId: string,
    analysis: AnalyzeRequestOutput,
  ) {
    const result = await pool.query(
      `INSERT INTO request_analyses (
        organization_id,
        request_id,
        category,
        priority,
        intent,
        summary,
        missing_information,
        suggested_reply
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        organizationId,
        requestId,
        analysis.category,
        analysis.priority,
        analysis.intent,
        analysis.summary,
        JSON.stringify(analysis.missing_information),
        analysis.suggested_reply,
      ],
    );
    return result.rows[0];
  },

  async getByRequestId(requestId: string, organizationId: string) {
    const result = await pool.query(
      `SELECT *
       FROM request_analyses
       WHERE request_id = $1
         AND organization_id = $2
       ORDER BY created_at DESC`,
      [requestId, organizationId],
    );

    return result.rows;
  },

  
  async countUrgentRequests(organizationId: string) {
    const result = await pool.query(
      `SELECT COUNT(*) AS total
         FROM (
             SELECT DISTINCT ON (request_id)
                 request_id,
                 priority
             FROM request_analyses
             WHERE organization_id = $1
             ORDER BY request_id, created_at DESC
         ) latest_analyses
         WHERE priority = 'urgent'`,
      [organizationId],
    );

    return Number(result.rows[0].total);
  },
};