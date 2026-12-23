import { Router } from "express";
import {
  changeUserRole,
  createManagedUser,
  listUsers,
  removeUser,
} from "../controllers/userController.js";

const router = Router();

router.get("/", listUsers);
router.post("/", createManagedUser);
router.patch("/:id/role", changeUserRole);
router.delete("/:id", removeUser);

export default router;
