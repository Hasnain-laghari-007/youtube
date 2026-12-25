import e from "express";
import { createComment, getVideoComments } from "../controllers/comment.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = e.Router()

router.route("/comment").post(verifyJWT,createComment)
router.get("/video/:videoId", getVideoComments)

export default router
