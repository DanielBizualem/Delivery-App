import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

cloudinary.config({
    cloud_name: env.cloudinary_cloud_name,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: env.cloudinary_api_secret,
    secure: true,
});

export default cloudinary;