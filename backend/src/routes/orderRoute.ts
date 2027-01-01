import { Router } from "express";
import multer from "multer";
import { AppError } from "../error/AppError.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { findOrder } from "../repository/orderRepository.js";
import { getCustomerId, orderHistory, placeOrder, uploadReceipt } from "../service/orderService.js";

export const orderRoute = Router();
orderRoute.use(authMiddleware);

orderRoute.post("/", async (req, res) => {
    res.status(201).json(await placeOrder(req.user!.userId, req.body));
});

orderRoute.get("/:id", async (req, res) => {
    const order = await findOrder(req.params.id, await getCustomerId(req.user!.userId));
    if (!order) throw new AppError(404, "Order not found");
    res.json(order);
});

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024 },
});

orderRoute.get("/", async (req, res) => {
    res.json(await orderHistory(req?.user!.userId, req.query.range));
});

orderRoute.post("/:id/payment",
    (req, res, next) => { console.log("1. route hit"); next(); },
    upload.single("receipt"),
    async (req, res, next) => {
        console.log("2. multer done", req.file?.size);
        try {
            res.status(201).json(await uploadReceipt(req.user!.userId, String(req.params.id), req.file));
        } catch (err) {
            console.error("upload failed:", err);
            next(err);
        }
    }
);