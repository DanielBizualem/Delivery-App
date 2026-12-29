import express from 'express'
import cors from 'cors'
import { errorHandler } from './middleware/errorHandler.js'
import { notFound } from './middleware/notFound.js'
import { appRouter } from './routes/index.js'
import cookieParser from 'cookie-parser'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './config/swagger.js'



export function createApp(){

    const app = express()

    app.use(express.json())
    app.use(express.urlencoded({extended:true}))
    app.use(cors({ origin: "http://localhost:3000", credentials: true }))
    app.use(cookieParser())
    app.use('/api', appRouter)
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.use(notFound)
    app.use(errorHandler)

    return app
}
