import { Router } from "express";
import { getCustomerId, payOrder, placeOrder } from "../service/orderService.js";
import { findOrder, findOrders } from "../repository/orderRepository.js";
import { AppError } from "../error/AppError.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import multer from "multer";
import { orderHistory, uploadReceipt } from "../service/orderService.js";

export const orderRoute = Router();
orderRoute.use(authMiddleware);

orderRoute.post("/", async (req, res) => {
    res.status(201).json(await placeOrder(res.locals.user.userId, req.body));
});

orderRoute.get("/:id", async (req, res) => {
    const order = await findOrder(req.params.id, await getCustomerId(res.locals.user.userId));
    if (!order) throw new AppError(404, "Order not found");
    res.json(order);
});

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024 },
});

orderRoute.get("/", async (req, res) => {
    res.json(await orderHistory(res.locals.user.userId, req.query.range));
});

orderRoute.post("/:id/payment", upload.single("receipt"), async (req, res) => {
    res.status(201).json(await uploadReceipt(res.locals.user.userId, String(req.params.id), req.file));
});