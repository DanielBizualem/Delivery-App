import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { deliveryStats, myOrders, updateDelivery } from "../service/deliveryService.js";

const courierRoute = Router();
courierRoute.use(authMiddleware);

courierRoute.get("/orders", async (_req, res) => {
    res.json(await myOrders(res.locals.user.userId));
});
courierRoute.get("/stats", async (_req, res) => {
    res.json(await deliveryStats(res.locals.user.userId));
});
courierRoute.patch("/orders/:id/accept", async (req, res) => {
    res.json(await updateDelivery(res.locals.user.userId, req.params.id, "accept"));
});
courierRoute.patch("/orders/:id/pickup", async (req, res) => {
    res.json(await updateDelivery(res.locals.user.userId, req.params.id, "pickUp"));
});
courierRoute.patch("/orders/:id/deliver", async (req, res) => {
    res.json(await updateDelivery(res.locals.user.userId, req.params.id, "deliver"));
});

export default courierRoute;