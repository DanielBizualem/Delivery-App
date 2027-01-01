import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getAnalytics } from "../service/analyticsService.js";
import { changeCourierStatus, getRiders, registerCourier, updateRider } from "../service/courierService.js";
import { ongoingOrders } from "../service/deliveryService.js";
import { assignOrder, getPricing, listDeliveredOrders, listPendingOrders, quoteOrder, updatePricing, verifyPayment } from "../service/orderService.js";

const adminRoute = Router();
adminRoute.use(authMiddleware);

adminRoute.get("/orders", async (req, res) => {
    res.json(await listPendingOrders(req.user!.userId));
});

adminRoute.patch("/orders/:id/quote", async (req, res) => {
    res.json(await quoteOrder(req.user!.userId, req.params.id, req.body?.distanceKm));
});

adminRoute.patch("/orders/:id/payment", async (req, res) => {
    res.json(await verifyPayment(req.user!.userId, req.params.id, req.body?.approved));
});

adminRoute.patch("/orders/:id/assign", async (req, res) => {
    res.json(await assignOrder(req.user!.userId, req.params.id, req.body?.bikerId));
});

adminRoute.post("/courier", async (req, res) => {
    res.status(201).json(await registerCourier(req.user!.userId, req.body));
});

adminRoute.patch("/bikers/:id/status", async (req, res) => {
    res.json(await changeCourierStatus(req.user!.userId, req.params.id, req.body?.isActive));
});

adminRoute.get("/analytics", async (req, res) => {
    res.json(await getAnalytics(req.user!.userId, req.query.range));
});

adminRoute.get("/pricing", async (req, res) => {
    res.json(await getPricing(req.user!.userId));
});

adminRoute.put("/pricing", async (req, res) => {
    const { pricePerKm, pricePerKg } = req.body ?? {};
    res.json(await updatePricing(req.user!.userId, pricePerKm, pricePerKg));
});
adminRoute.get("/orders/active", async (req, res) => {
    res.json(await ongoingOrders(req.user!.userId));
});

adminRoute.get("/bikers", async (req, res) => {
    res.json(await getRiders(req.user!.userId, req.query.range));
});

adminRoute.patch("/bikers/:id", async (req, res) => {
    res.json(await updateRider(req.user!.userId, String(req.params.id), req.body));
});

adminRoute.get("/orders/history", async (req, res) => {
    res.json(await listDeliveredOrders(req.user!.userId));
});


export default adminRoute;