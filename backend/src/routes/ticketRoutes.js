import { Router } from "express";
import {
  addTicket,
  bulkUpdateStatus,
  editTicket,
  getTicket,
  listTickets,
  removeTicket,
} from "../controllers/ticketController.js";

const router = Router();

router.get("/", listTickets);
router.patch("/bulk-status", bulkUpdateStatus);
router.get("/:id", getTicket);
router.post("/", addTicket);
router.put("/:id", editTicket);
router.patch("/:id", editTicket);
router.delete("/:id", removeTicket);

export default router;
