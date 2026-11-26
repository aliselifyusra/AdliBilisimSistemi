import express from "express";

import {
    getEvidence,
    addEvidence,
    updateEvidence,
    deleteEvidence,
    uploadEvidence,
    verifyEvidence,
    getEvidenceAuditLogs,
    getEvidenceFiles
} from "../controllers/evidenceController.js";

import upload from "../middleware/uploadMiddleware.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(verifyToken);

router.get("/", getEvidence);
router.post("/", authorizeRoles("Admin", "Uzman"), addEvidence);
router.put("/:id", authorizeRoles("Admin", "Uzman"), updateEvidence);
router.delete("/:id",authorizeRoles("Admin"), deleteEvidence);
router.post("/upload", authorizeRoles("Admin", "Uzman"), upload.single("file"), uploadEvidence);
router.get("/verify/:fileId", authorizeRoles("Admin", "Uzman"), verifyEvidence);
router.get("/files", authorizeRoles("Admin", "Uzman"), getEvidenceFiles);
router.get("/audit-logs", authorizeRoles("Admin"), getEvidenceAuditLogs);

export default router;