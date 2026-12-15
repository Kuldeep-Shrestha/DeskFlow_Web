import { Router } from "express";
import {
  changeUserRole,
  listUsers,
  removeUser,
} from "../controllers/userController.js";

const router = Router();

router.get("/", listUsers);
router.patch("/:id/role", changeUserRole);
router.delete("/:id", removeUser);

export default router;
