import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { toggleVideoLike } from "../controllers/like.controllers.js";
import rateLimit from "express-rate-limit";

const likeLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    keyGenerator: (req) => req.user?._id?.toString() || ipKeyGenerator(req.ip),
    handler: (req, res) => {
        res.status(429).json({ message: "Too many attempts. Try again after 1 minutes." });
    }
});

const router = Router()

router.route("/toggle/v/:videoId").post(verifyJWT,likeLimiter,toggleVideoLike)

export default router