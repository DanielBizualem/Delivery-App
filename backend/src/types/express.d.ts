import { TokenPayload } from './users'

declare global {
    namespace Express {
        interface Request{
            user?:TokenPayload
        }
    }
}

export { }
