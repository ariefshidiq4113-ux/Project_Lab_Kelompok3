import { Router } from "express";
import { registerFace, verifyFace, faceStatus, resetFace } from "../controllers/face.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const faceRouter = Router();

// Semua endpoint butuh token
faceRouter.use(requireAuth);

faceRouter.post("/register", registerFace);   // daftar wajah
faceRouter.post("/verify", verifyFace);       // verifikasi kecocokan wajah
faceRouter.get("/status", faceStatus);         // cek sudah daftar atau belum
faceRouter.delete("/reset", resetFace);        // hapus template (admin: ?memberId=<id>)

export default faceRouter;