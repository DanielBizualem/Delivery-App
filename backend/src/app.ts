import express from 'express'
import cors from 'cors'
import { errorHandler } from './middleware/errorHandler'
import { notFound } from './middleware/notFound'




export function createApp(){

    const app = express()

    app.use(express.json)
    app.use(express.urlencoded)
    app.use(cors)
    app.use(notFound)
    app.use(errorHandler)

    return app
}
