import { Router } from "express";
import { getStudents, getStudentsById,createStudent, updateStudent,deleteStudents } from "../controllers/studentControllers.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/",protect, getStudents);
router.get("/:id", getStudentsById);

router.post("/",createStudent);
router.put("/:id",updateStudent);

router.delete("/:id", deleteStudents);


export default router;