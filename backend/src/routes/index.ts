import { Router } from "express";
import { authRouter } from "./authRoute.js";
import { orderRoute } from "./orderRoute.js";
import adminRoute from "./adminRoute.js";
import courierRoute from "./courierRoute.js";

export const appRouter = Router()

appRouter.use('/auth', authRouter)
appRouter.use('/order',orderRoute)
appRouter.use('/admin',adminRoute)
appRouter.use('/courier',courierRoute)