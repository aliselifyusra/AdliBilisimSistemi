import express from "express";
import { 
    getUsers,
    createUser,
    deleteUser,
    updateUser
 } from "../controllers/userController.js";

 import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, isAdmin, getUsers);

router.post("/", verifyToken, isAdmin, createUser);

router.delete("/:id", verifyToken, isAdmin, deleteUser);

router.put("/:id", verifyToken, isAdmin, updateUser);

export default router;