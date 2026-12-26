import 'dotenv/config.js'


export const env = {
    port:Number(process.env.PORT ?? 5000),
    isProduction:(process.env.NODE_ENV ?? 'development') === 'production',
    node_env: process.env.NODE_ENV ?? 'development',
    log_level:process.env.LOG_LEVEL??'info',
    database_url:process.env.DATABASE_URL,
    jwt_access_token:process.env.JWT_ACCESS_SECRET,
    jwt_refresh_token:process.env.JWT_REFRESH_SECRET,
    expire_time:process.env.ACCESS_TOKEN_EXPIRE_TIME
}

