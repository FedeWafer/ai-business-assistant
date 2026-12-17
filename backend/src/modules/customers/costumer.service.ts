import { Result } from "pg";
import { pool } from "../../config/database.js";

export interface CustomerInput {
  name: string;
  email?: string;
  phone?: string;
  company_name?: string;
  notes?: string;
}

export async function getCustomers(organizationId: string) {
  const result = await pool.query(
    `
        SELECT * 
        FROM customers
        WHERE organization_id = $1
        ORDER BY created_at DESC
        `,
    [organizationId],
  );

  return result.rows;
}

export async function getCustomerById(id: string, organizationId: string) {
  const result = await pool.query(
    `
        SELECT * 
        FROM customers
        WHERE id = $1 AND organization_id = $2
        `,
    [id, organizationId],
  );

  return result.rows[0] ?? null;
}
export async function createCustomer(
  data: CustomerInput,
  organizationId: string,
) {
  const result = await pool.query(
    `INSERT INTO customers (
            organization_id,
            name,
            email,
            phone,
            company_name,
            notes
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
    [
      organizationId,
      data.name,
      data.email ?? null,
      data.phone ?? null,
      data.company_name ?? null,
      data.notes ?? null,
    ],
  );

  return result.rows[0];
}

export async function updateCustomer(
  id: string,
  data: CustomerInput,
  organizationId: string,
) {
  const result = await pool.query(
    `UPDATE customers
         SET name = $1,
             email = $2,
             phone = $3,
             company_name = $4,
             notes = $5,
             updated_at = NOW()
         WHERE id = $6 AND organization_id = $7
         RETURNING *`,
    [
      data.name,
      data.email ?? null,
      data.phone ?? null,
      data.company_name ?? null,
      data.notes ?? null,
      id,
      organizationId,
    ],
  );

  return result.rows[0] ?? null;
}

export async function deleteCustomer(id: string, organizationId: string) {
  const result = await pool.query(
    `DELETE FROM customers
         WHERE id = $1 AND organization_id = $2
         RETURNING id`,
    [id, organizationId],
  );

  return result.rowCount !== null && result.rowCount > 0;
}