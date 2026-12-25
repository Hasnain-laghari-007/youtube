import mongoose from "mongoose";
import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";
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
const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { before } = req.query;
    if (!mongoose.isObjectIdOrHexString(videoId) ||
        (before !== undefined && !mongoose.isObjectIdOrHexString(before))) {
        throw new ApiError("Invalid video or comment ID", 400);
    }
    if (!(await Video.exists({ _id: videoId, isDraft: false }))) {
        throw new ApiError("Video not found", 404);
    }

    const pageSize = 20;
    const filter = { video: videoId };
    const [comments, total] = await Promise.all([
        Comment.find(before ? { ...filter, _id: { $lt: before } } : filter)
            .sort({ _id: -1 })
            .limit(pageSize + 1)
            .populate("user", "_id username avatar")
            .lean(),
        before ? null : Comment.countDocuments(filter),
    ]);
    const hasMore = comments.length > pageSize;
    if (hasMore) comments.pop();

    return res.json(new ApiResponse("Comments fetched", {
        comments,
        total,
        nextCursor: hasMore ? comments.at(-1)._id : null,
    }, 200));
});

export {createComment, getVideoComments}
