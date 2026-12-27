import crypto from 'crypto'
import { env } from '../config/env.js'
import { CookieOptions } from 'express'

export const sha256 = (value:string):string=>
    crypto.createHash("sha256").update(value).digest("hex")


export const refreshCookie:CookieOptions = {
    httpOnly:true,
    secure:env.isProduction,
    sameSite:"lax",
    path:"/api/auth",
    maxAge: 7*24*60*60*1000
}

export const clearCookieOption:CookieOptions= {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/api/auth",
}