import dotenv from 'dotenv'
dotenv.config();

import express from 'express';
import mongoose from "mongoose"
import helmet from 'helmet'
import { sendError } from './helpers.js';
import { authLimiter, limiter } from './limits.js';
import authRoutes from './routes/auth.js'
import postRoutes from './routes/posts.js'

const app = express();
const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 30000

app.use(helmet());
app.use(express.json());

app.use(limiter);
app.use('/api/v1/register', authLimiter);
app.use('/api/v1/login', authLimiter);

mongoose.connect(MONGO_URI)
.then(()=> console.log("Database connected"))
.catch((err) => console.log("Connection error:", err));


app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`)
    next()
})

app.use('/api/v1', authRoutes);
app.use('/api/v1', postRoutes);

app.use((req,res)=>{
    sendError(res,"Route Not Found", 404);
});

app.use((err,req,res,next)=>{
    console.error(err.message);
    sendError(res,err.message,500);
})

app.listen(PORT,()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});