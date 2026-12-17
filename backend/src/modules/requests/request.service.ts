import { pool } from "../../config/database.js";
import type {
  BusinessRequest,
  CreateRequestDto,
  UpdateRequestDto,
} from "../../types/request.js";

export const requestService = {
  async getAll(organizationId: string): Promise<BusinessRequest[]> {
    const result = await pool.query(
      `SELECT *
            FROM requests
            WHERE organization_id = $1
            ORDER BY created_at DESC`,
      [organizationId],
    );

    return result.rows;
  },

  async getById(
    id: string,
    organizationId: string,
  ): Promise<BusinessRequest | null> {
    const result = await pool.query(
      `SELECT *
                FROM requests
                WHERE id = $1 AND organization_id = $2`,
      [id, organizationId],
    );

    return result.rows[0] ?? null;
  },

  async create(
    data: CreateRequestDto,
    organizationId: string,
  ): Promise<BusinessRequest> {
    if (data.customer_id) {
      const customer = await pool.query(
        `SELECT id
         FROM customers
         WHERE id = $1 AND organization_id = $2`,
        [data.customer_id, organizationId],
      );

      if (customer.rowCount === 0) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }
    }

    const result = await pool.query(
      `INSERT INTO requests (
        organization_id,
        customer_id,
        contact_name,
        contact_email,
        subject,
        message,
        source,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        organizationId,
        data.customer_id ?? null,
        data.contact_name,
        data.contact_email || null,
        data.subject,
        data.message,
        data.source ?? "manual",
        data.status ?? "new",
      ],
    );

    return result.rows[0];
  },

  async update(
    id: string,
    data: UpdateRequestDto,
    organizationId: string,
  ): Promise<BusinessRequest | null> {
    const fields = Object.keys(data) as (keyof UpdateRequestDto)[];

    if (fields.length === 0) {
      return null;
    }

    if (data.customer_id) {
      const customer = await pool.query(
        `SELECT id
         FROM customers
         WHERE id = $1 AND organization_id = $2`,
        [data.customer_id, organizationId],
      );

      if (customer.rowCount === 0) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }
    }

    const columnMap: Record<keyof UpdateRequestDto, string> = {
      customer_id: "customer_id",
      contact_name: "contact_name",
      contact_email: "contact_email",
      subject: "subject",
      message: "message",
      source: "source",
      status: "status",
    };

    const values: unknown[] = [];
    const setClauses = fields.map((field, index) => {
      values.push(
        field === "contact_email" && data[field] === "" ? null : data[field],
      );

      return `${columnMap[field]} = $${index + 1}`;
    });

    values.push(id, organizationId);

    const result = await pool.query(
      `UPDATE requests
       SET ${setClauses.join(", ")},
           updated_at = NOW()
       WHERE id = $${values.length - 1}
         AND organization_id = $${values.length}
       RETURNING *`,
      values,
    );

    return result.rows[0] ?? null;
  },

  async delete(id: string, organizationId: string): Promise<boolean> {
    const result = await pool.query(
      `DELETE FROM requests
       WHERE id = $1 AND organization_id = $2`,
      [id, organizationId],
    );

    return (result.rowCount ?? 0) > 0;
  },
};
