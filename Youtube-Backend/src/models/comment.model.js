import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    content : {
        required : [true,"Comment is required!"],
        type : String,
        minlength : [3,"At least 3 characters required!"]
    },
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : [true,"user is required!"]
    },
    video : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Video",
        required : [true,"video is required!"]
    }
},{timestamps : true})

commentSchema.index({ video: 1, _id: -1 })

export const Comment = mongoose.model("Comment",commentSchema)
