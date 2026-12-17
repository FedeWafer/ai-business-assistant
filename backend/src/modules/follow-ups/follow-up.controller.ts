import type { Request, Response } from "express";
import { followUpService } from "./follow-up.service.js";
import {
  createFollowUpSchema,
  updateFollowUpSchema,
} from "./follow-up.validator.js";

const organizationId = process.env.DEV_ORGANIZATION_ID!;

export const followUpController = {
  async getAll(_req: Request, res: Response) {
    try {
      const followUps = await followUpService.getAll(organizationId);
      return res.status(200).json(followUps);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore durante il recupero dei promemoria.",
      });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const followUp = await followUpService.getById(
        req.params.id as string,
        organizationId,
      );

      if (!followUp) {
        return res.status(404).json({
          message: "Promemoria non trovato.",
        });
      }

      return res.status(200).json(followUp);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore durante il recupero del promemoria.",
      });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const validation = createFollowUpSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Dati non validi.",
          errors: validation.error.flatten(),
        });
      }

      const followUp = await followUpService.create(
        validation.data,
        organizationId,
      );

      if (!followUp) {
        return res.status(404).json({
          message: "Richiesta commerciale non trovata.",
        });
      }

      return res.status(201).json(followUp);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore durante la creazione del promemoria.",
      });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const validation = updateFollowUpSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Dati non validi.",
          errors: validation.error.flatten(),
        });
      }

      const followUp = await followUpService.update(
        req.params.id as string,
        organizationId,
        validation.data,
      );

      if (!followUp) {
        return res.status(404).json({
          message: "Promemoria non trovato.",
        });
      }

      return res.status(200).json(followUp);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore durante la modifica del promemoria.",
      });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const deleted = await followUpService.delete(
        req.params.id as string,
        organizationId,
      );

      if (!deleted) {
        return res.status(404).json({
          message: "Promemoria non trovato.",
        });
      }

      return res.status(200).json({
        message: "Promemoria eliminato correttamente.",
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore durante l'eliminazione del promemoria.",
      });
    }
  },
};
