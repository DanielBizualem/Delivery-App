import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";

import { getProfile, getSessions, logoutDevice, updateProfile, uploadPhoto } from "../service/profileService.js";
import multer from "multer";

const profileRoute = Router();
profileRoute.use(authMiddleware);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024 },
});

profileRoute.get("/", async (req, res) => {
    res.json(await getProfile(req.user!.userId));
});

profileRoute.patch("/", async (req, res) => {
    await updateProfile(req.user!.userId, req.user!.sessionId, req.body);
    res.sendStatus(204);
});

profileRoute.post("/photo", upload.single("photo"), async (req, res) => {
    res.json(await uploadPhoto(req.user!.userId, req.file));
});

profileRoute.get("/sessions", async (req, res) => {
    res.json(await getSessions(req.user!.userId, req.user!.sessionId));
});

profileRoute.delete("/sessions/:id", async (req, res) => {
    await logoutDevice(req.user!.userId, String(req.params.id));
    res.sendStatus(204);
});

export default profileRoute;