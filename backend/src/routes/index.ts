import { Router } from "express";
import { authRouter } from "./authRoute.js";

export const appRouter = Router()

appRouter.use('/auth', authRouter)