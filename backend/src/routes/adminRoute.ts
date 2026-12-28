import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { assignOrder, getPricing, listPendingOrders, quoteOrder, updatePricing, verifyPayment } from "../service/orderService.js";
import { changeCourierStatus, registerCourier } from "../service/courierService.js";
import { getAnalytics } from "../service/analyticsService.js";
import { ongoingOrders } from "../service/deliveryService.js";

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

adminRoute.get("/pricing", async (_req, res) => {
    res.json(await getPricing(res.locals.user.userId));
});

adminRoute.put("/pricing", async (req, res) => {
    const { pricePerKm, pricePerKg } = req.body ?? {};
    res.json(await updatePricing(res.locals.user.userId, pricePerKm, pricePerKg));
});
adminRoute.get("/orders/active", async (_req, res) => {
    res.json(await ongoingOrders(res.locals.user.userId));
});


export default adminRoute;