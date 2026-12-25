import {
  ApiError,
  ApiResponse,
  asyncHandler,
  uploadOnCloudinary,
  deleteOnCloudinary,
  deleteVideoOnCloudinary,
  safeRedisGet,
  safeRedisSet,
} from "../utils/index.js";
import { Video } from "../models/video.model.js";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";

const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description = "" } = req.body;
  const id = req.params?.id;
  let thumbnailFile = req.file?.path;
  if (!mongoose.isValidObjectId(id))
    throw new ApiError("Invalid video id!", 400);
  if (!title) {
    throw new ApiError("Title of the video is required!", 400);
  }

  if (!thumbnailFile) {
    throw new ApiError("Thumbnail is  required!", 400);
  }
  const publishedVideo = await Video.findOne({ _id: id, owner: req.user._id }); // searching draft video
  if (!publishedVideo) throw new ApiError("Video not found", 404);

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    thumbnailFile = await uploadOnCloudinary(thumbnailFile, "Thumbnails");

    const video = await Video.findOneAndUpdate(
      {
        _id: id,
        owner: req.user?._id,
      },
      {
        $set: {
          title,
          description,
          thumbnail: thumbnailFile?.secure_url,
          isDraft: false,
        },
      },
      { new: true },
    ).session(session);

    if (!video) {
      throw new ApiError("Video not created in DB", 500);
    }

    await User.findByIdAndUpdate(req.user?._id, {
      $inc: {
        videosCount: 1,
      },
    }).session(session);

    await session.commitTransaction();

    return res
      .status(201)
      .json(new ApiResponse("Video uploaded successfully", video, 201));
  } catch (error) {
    await session.abortTransaction();

    if (publishedVideo?.videoFile) {
      // published video delete
      await deleteVideoOnCloudinary(publishedVideo.videoFile);
      await Video.findByIdAndDelete(publishedVideo._id);
    }

    if (thumbnailFile?.secure_url)
      await deleteOnCloudinary(thumbnailFile.secure_url);
    throw new ApiError(error.message, 500);
  } finally {
    await session.endSession();
  }
});

const uploadVideoDraft = asyncHandler(async (req, res) => {
  let videoFile = req.file?.path;

  if (!videoFile) {
    throw new ApiError("Video is required!", 400);
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    videoFile = await uploadOnCloudinary(videoFile, "Videos");

    const video = await Video.create(
      [
        {
          videoFile: videoFile.secure_url,
          duration: videoFile.duration,
          owner: req.user?._id,
          isDraft: true,
        },
      ],
      { session },
    );
    if (!video[0]) {
      throw new ApiError("Video not created in DB", 500);
    }

    await session.commitTransaction();
    return res
      .status(201)
      .json(new ApiResponse("Video uploaded successfully", video[0], 201));
  } catch (error) {
    await session.abortTransaction();

    if (videoFile?.secure_url) {
      await deleteVideoOnCloudinary(videoFile.secure_url);
    }

    throw new ApiError(error.message, 500);
  } finally {
    await session.endSession();
  }
});

const deleteVideo = asyncHandler(async (req, res) => {
  const id = req.params?.id;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError("Invalid Id", 400);
  }
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const deletedVideo = await Video.findOneAndDelete({
      _id: id,
      owner: req.user._id,
    }).session(session);
    if (!deletedVideo) {
      throw new ApiError("Video not found", 404);
    }

    if (!deletedVideo?.isDraft) {
      await User.findByIdAndUpdate(req.user?._id, {
        $inc: {
          videosCount: -1,
        },
      }).session(session);
    }

    await session.commitTransaction();

    await deleteVideoOnCloudinary(deletedVideo.videoFile);
    if (deletedVideo?.thumbnail)
      await deleteOnCloudinary(deletedVideo.thumbnail);
    return res
      .status(200)
      .json(new ApiResponse("Video delete successfully", {}, 204));
  } catch (error) {
    await session.abortTransaction();
    throw new ApiError(error.message, 500);
  } finally {
    await session.endSession();
  }
});

const getVideo = asyncHandler(async (req, res) => {
  const id = req.params?.id;
  const userId = req.user?._id;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError("Invalid Id", 400);
  }

  const video = await Video.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(id),
        isDraft : false
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "videoOwnerInfo",
        pipeline: [
          {
            $project: {
              avatar: 1,
              username: 1,
              subscribers: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        info: { $first: "$videoOwnerInfo" },
      },
    },
    {
      $set: {
        owner: {
          avatar: "$info.avatar",
          username: "$info.username",
          subscribers: "$info.subscribers",
          _id: "$info._id",
        },
      },
    },
    {
      $project: {
        info: 0,
        videoOwnerInfo: 0,
      },
    },
  ]);

  if (!video.length) {
    throw new ApiError("Video not found", 404);
  }

  await Video.findByIdAndUpdate(id, {
    $inc: {
      views: 1,
    },
  });

  if (userId) {
    await User.findByIdAndUpdate(userId, {
      $pull: { watchHistory: video[0]._id },
    });
    await User.findByIdAndUpdate(userId, {
      $push: { watchHistory: video[0]._id },
    });
  }

  const isLiked = await Like.findOne({
    video: new mongoose.Types.ObjectId(id),
    liker: new mongoose.Types.ObjectId(userId),
  });
  if (isLiked) {
    video[0].liked = true;
  } else {
    video[0].liked = false;
  }

  const isSubscribed = await Subscription.findOne({
    subscriber: userId,
    channel: video[0]?.owner?._id,
  });
  if (isSubscribed) {
    video[0].channelSubscribed = true;
  } else {
    video[0].channelSubscribed = false;
  }

  if (req.query.includeComments !== "false") {
    video[0].comments = await Comment.find({ video: video[0]._id })
      .sort({ createdAt: -1 })
      .populate("user", "_id username avatar");
  }

  return res
    .status(200)
    .json(new ApiResponse("Video fetched succesfully", video[0], 200));
});

const getVideos = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sortBy = req.query?.sortBy || "createdAt";
  const sortType = req.query?.sortType === "asc" ? 1 : -1;
  const searchTerm =
    typeof req.query.search_query === "string"
      ? req.query.search_query.trim()
      : "";
  const searchPattern = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  let myAggregation = Video.aggregate([
    {
      $match: {
        title: { $exists: true, $ne: "" }, isDraft : false
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "videoOwner",
      },
    },
    {
      $set: {
        username: "$videoOwner.username",
        avatar: "$videoOwner.avatar",
      },
    },
    ...(searchPattern
      ? [
          {
            $match: {
              $or: [
                { title: { $regex: searchPattern, $options: "i" } },
                { description: { $regex: searchPattern, $options: "i" } },
                { "videoOwner.username": { $regex: searchPattern, $options: "i" } },
              ],
            },
          },
        ]
      : []),
    {
      $sort: {
        [sortBy]: sortType,
      },
    },
  ]);
  const options = {
    page,
    limit,
  };

  const result = await Video.aggregatePaginate(
    myAggregation,
    options,
    function (err, result) {
      if (err) {
        throw new ApiError(err, 500);
      }
      return result;
    },
  );

  return res
    .status(200)
    .json(new ApiResponse("Videos fetched successfully", result, 200));
});

const userTopVideos = asyncHandler(async (req, res) => {
  const userId = req.params?.id;
  let topVideos = await safeRedisGet(`topVideos:${userId}`);
  if (topVideos) {
    return res
      .status(200)
      .json(
        new ApiResponse("Top videos fetched successfully!", topVideos, 200),
      );
  }

  topVideos = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(userId),
        isDraft : false
      },
    },
    {
      $sort: {
        views: -1,
      },
    },
    {
      $limit: 10,
    },
  ]);

  if (topVideos?.length) await safeRedisSet(`topVideos:${userId}`, topVideos);

  return res
    .status(200)
    .json(new ApiResponse("Top videos fetched successfully", topVideos, 200));
});
const getCurrentUserVideos = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError("Invalid User Id", 400);
  }
  const videos = await Video.aggregate([
    {
      $match: {
        owner: userId,
        isDraft: false,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "userField",
      },
    },
    {
      $addFields: {
        userInfo: { $first: "$userField" },
      },
    },
    {
      $set: {
        avatar: "$userInfo.avatar",
        channel: "$userInfo.username",
      },
    },
    {
      $project: {
        userField: 0,
        userInfo: 0,
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse("Videos Fetched Successfully!", videos, 200));
});

export {
  uploadVideo,
  deleteVideo,
  getVideo,
  getVideos,
  userTopVideos,
  uploadVideoDraft,
  getCurrentUserVideos,
};
