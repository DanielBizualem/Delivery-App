import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getReadAlerts, markAlertsRead } from "../service/notificationService.js";

const notificationRoute = Router();
notificationRoute.use(authMiddleware);

notificationRoute.get("/read", async (req, res) => {
    res.json(await getReadAlerts(req.user!.userId));
});

notificationRoute.post("/read", async (req, res) => {
    await markAlertsRead(req.user!.userId, req.body?.ids);
    res.sendStatus(204);
});

export default notificationRoute;