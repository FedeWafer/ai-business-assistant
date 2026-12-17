import { Router } from "express";

import { addCustomer, editCustomer, findCustomer, listCustomers, removeCustomer } from "./costumer.controller.js";

const router = Router();

router.get("/", listCustomers);
router.get("/:id", findCustomer);
router.post("/", addCustomer);
router.put("/:id", editCustomer);
router.delete("/:id", removeCustomer);

export default router;