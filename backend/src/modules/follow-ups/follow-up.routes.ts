import { Router } from "express";
import { followUpController } from "./follow-up.controller.js";

const router = Router();

router.get("/", followUpController.getAll);
router.get("/:id", followUpController.getById);
router.post("/", followUpController.create);
router.put("/:id", followUpController.update);
router.delete("/:id", followUpController.delete);

export default router;
