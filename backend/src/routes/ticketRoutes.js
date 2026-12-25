import { Router } from "express";
import {
  addTicket,
  bulkUpdateStatus,
  editTicket,
  getTicket,
  listTickets,
  removeTicket,
} from "../controllers/ticketController.js";
import { uploadDocument } from "../middleware/upload.js";
import { checkDocumentSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", listTickets);
router.patch("/bulk-status", bulkUpdateStatus);
router.get("/:id", getTicket);
router.post("/", uploadDocument, checkDocumentSignature, addTicket);
router.put("/:id", uploadDocument, checkDocumentSignature, editTicket);
router.patch("/:id", uploadDocument, checkDocumentSignature, editTicket);
router.delete("/:id", removeTicket);

export default router;
