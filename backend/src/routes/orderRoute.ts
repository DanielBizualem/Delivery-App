import { Router } from "express";
import { getCustomerId, payOrder, placeOrder } from "../service/orderService.js";
import { findOrder, findOrders } from "../repository/orderRepository.js";
import { AppError } from "../error/AppError.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

export const orderRoute = Router();
orderRoute.use(authMiddleware);

orderRoute.post("/", async (req, res) => {
    res.status(201).json(await placeOrder(res.locals.user.userId, req.body));
});

orderRoute.get("/", async (_req, res) => {
    res.json(await findOrders(await getCustomerId(res.locals.user.userId)));
});

orderRoute.get("/:id", async (req, res) => {
    const order = await findOrder(req.params.id, await getCustomerId(res.locals.user.userId));
    if (!order) throw new AppError(404, "Order not found");
    res.json(order);
});

orderRoute.post("/:id/payment", async (req, res) => {
    res.status(201).json(await payOrder(res.locals.user.userId, req.params.id, req.body?.receiptUrl));
});

