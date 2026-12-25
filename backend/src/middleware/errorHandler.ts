import { Request, Response, NextFunction } from "express";
import { AppError } from "../error/AppError";


export function errorHandler(error:Error, req:Request, res:Response, next:NextFunction):void{
    try{
        if(error instanceof AppError){
            res.status(error.statusCode).json({
                success:false,
                message:error.message
            })
            return
        }
    }catch(error){
        res.status(500).json({
            success:false,
            message:'Internal server error'
        })
    }
}