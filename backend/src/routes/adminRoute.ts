import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { assignOrder, listPendingOrders, quoteOrder, verifyPayment } from "../service/orderService.js";
import { changeCourierStatus, registerCourier } from "../service/courierService.js";
import { getAnalytics } from "../service/analyticsService.js";

const adminRoute = Router();
adminRoute.use(authMiddleware);

adminRoute.get("/orders", async (_req, res) => {
    res.json(await listPendingOrders(res.locals.user.userId));
});

adminRoute.patch("/orders/:id/quote", async (req, res) => {
    res.json(await quoteOrder(res.locals.user.userId, req.params.id, req.body?.distanceKm));
});

adminRoute.patch("/orders/:id/payment", async (req, res) => {
    res.json(await verifyPayment(res.locals.user.userId, req.params.id, req.body?.approved));
});

adminRoute.patch("/orders/:id/assign", async (req, res) => {
    res.json(await assignOrder(res.locals.user.userId, req.params.id, req.body?.bikerId));
});

adminRoute.post("/courier", async (req, res) => {
    res.status(201).json(await registerCourier(res.locals.user.userId, req.body));
});

adminRoute.patch("/bikers/:id/status", async (req, res) => {
    res.json(await changeCourierStatus(res.locals.user.userId, req.params.id, req.body?.isActive));
});

adminRoute.get("/analytics", async (req, res) => {
    res.json(await getAnalytics(res.locals.user.userId, req.query.range));
});

export default adminRoute;