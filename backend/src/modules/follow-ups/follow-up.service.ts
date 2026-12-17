import { pool } from "../../config/database.js";
import type {
  CreateFollowUpInput,
  UpdateFollowUpInput,
} from "./follow-up.validator.js";

export const followUpService = {
  async getAll(organizationId: string) {
    const result = await pool.query(
      `SELECT *
             FROM follow_ups
             WHERE organization_id = $1
             ORDER BY due_at ASC`,
      [organizationId],
    );

    return result.rows;
  },

  async getById(id: string, organizationId: string) {
    const result = await pool.query(
      `SELECT *
             FROM follow_ups
             WHERE id = $1
               AND organization_id = $2`,
      [id, organizationId],
    );

    return result.rows[0] ?? null;
  },

  async create(data: CreateFollowUpInput, organizationId: string) {
    const result = await pool.query(
      `INSERT INTO follow_ups (
                organization_id,
                request_id,
                title,
                description,
                due_at
            )
            SELECT $1, r.id, $3, $4, $5
            FROM requests r
            WHERE r.id = $2
              AND r.organization_id = $1
            RETURNING *`,
      [
        organizationId,
        data.request_id,
        data.title,
        data.description ?? null,
        data.due_at,
      ],
    );

    return result.rows[0] ?? null;
  },

  async update(id: string, organizationId: string, data: UpdateFollowUpInput) {
    const result = await pool.query(
      `UPDATE follow_ups
             SET
                title = COALESCE($3, title),
                description = CASE
                    WHEN $4::boolean THEN $5
                    ELSE description
                END,
                due_at = COALESCE($6, due_at),
                status = COALESCE($7, status),
                updated_at = NOW()
             WHERE id = $1
               AND organization_id = $2
             RETURNING *`,
      [
        id,
        organizationId,
        data.title ?? null,
        data.description !== undefined,
        data.description ?? null,
        data.due_at ?? null,
        data.status ?? null,
      ],
    );

    return result.rows[0] ?? null;
  },

  async delete(id: string, organizationId: string) {
    const result = await pool.query(
      `DELETE FROM follow_ups
             WHERE id = $1
               AND organization_id = $2
             RETURNING id`,
      [id, organizationId],
    );

    return result.rowCount !== 0;
  },
};
