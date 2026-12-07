import e from "express";
import { createComment } from "../controllers/comment.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = e.Router()

router.route("/comment").post(verifyJWT,createComment)

export default router