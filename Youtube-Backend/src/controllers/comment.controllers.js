import mongoose from "mongoose";
import { Comment } from "../models/comment.model.js";
import { asyncHandler,ApiError,ApiResponse } from "../utils/index.js";

const createComment = asyncHandler(async(req,res) => {
    let data = req.body?.comment
    let userId = req.user?._id

    if(!data){
        throw new ApiError("Comment is required!",400)
    }
    if(!data?.videoId || !mongoose.isValidObjectId(data?.videoId)){
        throw new ApiError("Video Id is not valid",400)
    }
    

    const commentDoc = await Comment.create({
        content : data?.content,
        user : userId,
        video : data?.videoId
    })

    if(!commentDoc){
        throw new ApiError("Error occur while saving comment",500)
    }

    return res.status(200)
    .json(
        new ApiResponse("Comment posted successfully!",commentDoc,200)
    )
})
export {createComment}