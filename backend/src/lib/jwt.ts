import 'dotenv/config.js'
import { env } from "../config/env.js";
import { authPayload } from "../types/authPayload.js";
import jwt from 'jsonwebtoken'
import { SignOptions } from "jsonwebtoken";
import { AppError } from '../error/AppError.js';



export function jwt_access_token(payload:authPayload):string{
    const options:SignOptions = {
        expiresIn:env.expire_time as SignOptions['expiresIn']
    }
    if(!env.jwt_access_token){
        throw new AppError(403,'access token is required!')
    }
    return jwt.sign(payload,env.jwt_access_token,options)
}

export function jwt_refresh_token(payload:authPayload):string{
    if(!env.jwt_refresh_token){
        throw new AppError(403,'refresh token is required!')
    }
    return jwt.sign(payload,env.jwt_refresh_token, {expiresIn:'7d'})
}

export function verifyAccessToken(token:string):authPayload{
    try{
        if(!env.jwt_access_token){
            throw new AppError(403, 'Access token is required!')
        }
        return jwt.verify(token,env.jwt_access_token) as authPayload
    }catch(error){
        throw new AppError(403,'Invalid access token or expired access token!')
    }
}