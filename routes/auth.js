import dotenv from 'dotenv';
dotenv.config();

import {Router} from 'express';
import bcrypt from 'bcrypt';
import jwt  from 'jsonwebtoken'
import { validator } from '../middlewares/validate.js';
import { loginSchema, registerSchema } from '../schemas.js';
import { User } from '../schema.js';
import { sendError, sendSuccess } from '../helpers.js';

const JWT_SECRET = process.env.JWT_SECRET;

const router = Router();

router.post('/register', validator(registerSchema), async(req,res)=>{
    const {email,password} = req.body;
    const exists = await User.findOne({email});
    if(exists) return sendError(res, "Email already in use", 400);

    const hashed = await bcrypt.hash(password,10);

    const user = User.create({email, password : hashed});
    sendSuccess(res,{message : "Account created 🥰"}, 201)
})

router.post('/login', validator(loginSchema), async(req,res)=>{
    const {email,password} = req.body;
    const user = await User.findOne({email});
    if(!user) return sendError(res, "Invalid user credentials",400);

    const match = await bcrypt.compare(password, user.password);
    if(!match) return sendError(res, "Invalid user credentials",400);

    const token = jwt.sign({userId : user._id},JWT_SECRET, {expiresIn : '3d'});
    sendSuccess(res,{token});
})

export default router;