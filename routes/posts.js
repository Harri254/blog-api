import { Router } from "express";
import { Post } from "../schema.js";
import { sendError, sendSuccess } from "../helpers.js";
import { validator } from "../middlewares/validate.js";
import {protect} from "../middlewares/auth.js"
import { postSchema } from "../schemas.js";

const router = Router();

router.get('/posts', async (req, res) => {
  const filter = req.query.author ? { author: req.query.author } : {}
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const skip = (page - 1) * limit

  const posts = await Post.find(filter).skip(skip).limit(limit)
  const total = await Post.countDocuments(filter)

  sendSuccess(res, { posts, page, totalPages: Math.ceil(total / limit), total })
})

router.get('/posts/:id', async(req,res)=>{
    const post = await Post.findById(req.params.id);
    if(!post) return sendError(res,"Post not Found",404);
    sendSuccess(res,post);
})

router.post('/posts',protect,validator(postSchema),async(req,res)=>{
    const {title,body} = req.body;
    const post = new Post({title,body,author:req.userId});
    await post.save();
    sendSuccess(res,post,201);
})

router.put('/posts/:id', protect ,validator(postSchema),async(req,res)=>{
    const post = await Post.findById(req.params.id);
    if(!post) return sendError(res,"Post not Found",404);

    if(!post.author.equals(req.userId)) return sendError(res, "Can't edit others posts",403);
    
    const updated = await Post.findByIdAndUpdate(
        req.params.id,
        req.body,
        {returnDocument : 'after'}
    );
    sendSuccess(res,updated)
})

router.delete('/posts/:id',protect, async(req,res)=>{
    const post = await Post.findById(req.params.id);
    if(!post) return sendError(res,"Post not Found",404);

    if(!post.author.equals(req.userId)) return sendError(res, "Can't delete others posts");
    const deleted = await Post.findByIdAndDelete(req.params.id);
    sendSuccess(res,{deleted, message: "Deleted Successfully"});
})

export default router;