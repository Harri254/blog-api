import dotenv from 'dotenv';
dotenv.config();

import jwt from 'jsonwebtoken';
import { sendError } from '../helpers.js';

const JWT_SECRET = process.env.JWT_SECRET;

export const protect = (req,res,next) =>{
    const header = req.headers.authorization;
    if(!header) return sendError(res, "No token provided",401);

    const token = header.split(" ")[1];

    try {
        const decode = jwt.verify(token, JWT_SECRET);
        req.userId = decode.userId;
        next();
    } catch (err) {
        return sendError(res, "Invalid or Expired token", 401);
    }
}