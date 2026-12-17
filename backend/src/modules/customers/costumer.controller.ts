import type { Request, Response } from "express";

import {
  getCustomerById,
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "./costumer.service.js";

import { z } from "zod";

const customerSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  phone: z.string().max(30).optional(),
  company_name: z.string().max(150).optional(),
  notes: z.string().max(5000).optional(),
});

const organizationId = process.env.DEV_ORGANIZATION_ID!;

export async function listCustomers(req: Request, res: Response) {
  try {
    const customers = await getCustomers(organizationId);
    res.json(customers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Errore nel recupero clienti" });
  }
}

export async function findCustomer(req: Request, res: Response) {
  try {
    const customerId = req.params.id;
    if (typeof customerId !== "string") {
      res.status(400).json({ message: "ID cliente non valido" });
      return;
    }
    const customer = await getCustomerById(customerId, organizationId);

    if (!customer) {
      return res.status(404).json({
        message: "Cliente non trovato",
      });
    }
    return res.json(customer);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "errore nel recupero del cliente",
    });
  }
}

export async function addCustomer(req: Request, res: Response) {
  try {
    const validation = customerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Dati non validi",
        errors: validation.error.flatten(),
      });
    }
    const customer = await createCustomer(validation.data, organizationId);
    return res.status(201).json(customer);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Errore nella creazione del cliente",
    });
  }
}

export async function editCustomer(req: Request, res: Response) {
  try {
    const customerId = req.params.id;
    if (typeof customerId !== "string") {
      res.status(400).json({ message: "ID cliente non valido" });
      return;
    }
    const validation = customerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Dati non validi",
        errors: validation.error.flatten(),
      });
    }

    const customer = await updateCustomer(
      customerId,
      validation.data,
      organizationId,
    );
    if (!customer) {
      return res.status(404).json({
        message: "Cliente non trovato",
      });
    }
    return res.json(customer);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Errrore nellla modifica del cliente",
    });
  }
}

export async function removeCustomer(req: Request, res: Response) {
  try {

    const customerId = req.params.id;
    if (typeof customerId !== "string") {
      res.status(400).json({ message: "ID cliente non valido" });
      return;
    }

    const deleted = await deleteCustomer(customerId, organizationId);

    if (!deleted) {
      return res.status(404).json({
        message: "Cliente non trovato",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Errore nell'eliminazione cliente",
    });
  }
}