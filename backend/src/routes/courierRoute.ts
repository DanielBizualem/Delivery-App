import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { deliveryStats, myOrders, updateDelivery } from "../service/deliveryService.js";
import { deliveryHistory, getAvailability, setAvailability } from "../service/courierService.js";

const courierRoute = Router();
courierRoute.use(authMiddleware);

courierRoute.get("/orders", async (req, res) => {
    res.json(await myOrders(req.user!.userId));
});
courierRoute.get("/stats", async (req, res) => {
    res.json(await deliveryStats(req.user!.userId));
});
courierRoute.patch("/orders/:id/accept", async (req, res) => {
    res.json(await updateDelivery(req.user!.userId, req.params.id, "accept"));
});
courierRoute.patch("/orders/:id/pickup", async (req, res) => {
    res.json(await updateDelivery(req.user!.userId, req.params.id, "pickUp"));
});
courierRoute.patch("/orders/:id/deliver", async (req, res) => {
    res.json(await updateDelivery(req.user!.userId, req.params.id, "deliver"));
});

courierRoute.get("/availability", async (req, res) => {
    res.json(await getAvailability(req.user!.userId));
});

courierRoute.patch("/availability", async (req, res) => {
    res.json(await setAvailability(req.user!.userId, req.body?.status));
});

courierRoute.get("/history", async (req, res) => {
    res.json(await deliveryHistory(req.user!.userId, req.query.range));
});

export default courierRoute;