import { Router } from "express";
import {
  getProfile,
  removeProfileAvatar,
  uploadProfileAvatar,
} from "../controllers/profileController.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkImageSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getProfile);
router.post("/avatar", uploadAvatar, checkImageSignature, uploadProfileAvatar);
router.delete("/avatar", removeProfileAvatar);

export default router;
