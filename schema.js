import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true
    }
});

export const User = mongoose.model('User', userSchema);

const postSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true,
    }, 
    body : {
        type : String,
        required : true
    },
    author : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    createdAt : {
        type : Date,
        default : Date.now
    },
});

export const Post = mongoose.model('Post', postSchema);