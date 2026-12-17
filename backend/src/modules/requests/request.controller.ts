import { Request, Response } from "express";
import { requestService } from "./request.service.js";
import {
  createRequestSchema,
  updateRequestSchema,
} from "./request.validator.js";
import { analyzeRequestWithAI } from "./ai.service.js";
import { requestAnalysisService } from "./request-analysis.service.js";

const organizationId = process.env.DEV_ORGANIZATION_ID!;

export const requestController = {
  async getAll(req: Request, res: Response) {
    try {
      const requests = await requestService.getAll(organizationId);

      return res.status(200).json(requests);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore nel recupero delle richeste",
      });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const request = await requestService.getById(
        Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
        organizationId,
      );

      if (!request) {
        return res.status(404).json({
          message: "Richiesta non trovata",
        });
      }
      return res.status(200).json(request);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore nel recupero della richesta",
      });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const validation = createRequestSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Dati no validi.",
          errors: validation.error.flatten(),
        });
      }

      const newRrquest = await requestService.create(
        validation.data,
        organizationId,
      );
      return res.status(201).json(newRrquest);
    } catch (error) {
      if (error instanceof Error && error.message === "CUSTOMER_NOT_FOUND") {
        return res.status(404).json({
          message: "Cliente non trovato",
        });
      }
      console.error(error);
      return res.status(500).json({
        message: "Errore nella creazione della richiesta",
      });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const validation = updateRequestSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          message: "Dati non trovati",
          errors: validation.error.flatten(),
        });
      }

      const updateRequest = await requestService.update(
        Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
        validation.data,
        organizationId,
      );

      if (!updateRequest) {
        return res.status(404).json({
          message: "Richiesta non trovata",
        });
      }
      return res.status(200).json(updateRequest);
    } catch (error) {
      if (error instanceof Error && error.message === "CUSTOMER_NOT_FOUND") {
        return res.status(404).json({
          message: "Cliente non trovato",
        });
      }

      console.error(error);
      return res.status(500).json({
        message: "Errore nella modifica della richiesta",
      });
    }
  },

  async analyze(req: Request, res: Response) {
    try {
      const id = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const businessRequest = await requestService.getById(id, organizationId);

      if (!businessRequest) {
        return res.status(404).json({
          message: "Richiesta non trovata",
        });
      }

      const analysis = await analyzeRequestWithAI({
        subject: businessRequest.subject,
        message: businessRequest.message,
        contact_name: businessRequest.contact_name,
      });

      const savedAnalysis = await requestAnalysisService.create(
        id,
        organizationId,
        analysis,
      );
      return res.status(200).json(savedAnalysis);
    } catch (err) {
      console.error("Errore nell'analisi AI", err);

      return res.status(500).json({
        message: "Errore durante l'analisi AI",
      });
    }
  },

  async getAnalises(req: Request, res: Response) {
    try {
      const id = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const businessRequest = await requestService.getById(id, organizationId);
      if (!businessRequest) {
        return res.status(404).json({
          message: "Richiesta non trovata",
        });
      }

      const analyses = await requestAnalysisService.getByRequestId(
        id,
        organizationId,
      );
      return res.status(200).json(analyses);
    } catch (err) {
      console.error("Errore nel recupero delle analisi:", err);

      return res.status(500).json({
        message: "Errore nel recupero delle analisi AI",
      });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const deleted = await requestService.delete(
        Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
        organizationId,
      );

      if (!deleted) {
        return res.status(404).json({
          message: "Richiesta non trovata.",
        });
      }

      return res.status(200).json({
        message: "Richiesta eliminata correttamente.",
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Errore nell'eliminazione della richiesta.",
      });
    }
  },


  async getUrgentCount(_req: Request, res: Response) {
    try {
      const organizationId = process.env.DEV_ORGANIZATION_ID!;
      const total =
        await requestAnalysisService.countUrgentRequests(organizationId);

      return res.status(200).json({ total });
    } catch (error) {
      console.error("Errore conteggio richieste urgenti:", error);
      return res.status(500).json({
        message: "Errore durante il conteggio delle richieste urgenti.",
      });
    }
  },
};
