import { Router } from "express";
import { requestController } from "./request.controller.js";

const router = Router();

router.get("/urgent-count", requestController.getUrgentCount);




router.get("/", requestController.getAll);

router.get("/:id", requestController.getById);

router.post("/", requestController.create);

router.post("/:id/analyze", requestController.analyze);

router.get("/:id/analyses", requestController.getAnalises);

router.put("/:id", requestController.update);


router.delete("/:id", requestController.delete);

export default router;
