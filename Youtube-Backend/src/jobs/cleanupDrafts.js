import cron from "node-cron";
import { Video } from "../models/video.model.js";
import { deleteVideoOnCloudinary } from "../utils/cloudinary.js";

const DRAFT_MAX_AGE_HOURS = 24;

export const cleanupDrafts = async () => {
    const cutoff = new Date(Date.now() - DRAFT_MAX_AGE_HOURS * 60 * 60 * 1000);

    const drafts = await Video.find({
        isDraft: true,
        createdAt: { $lt: cutoff },
    });

    for (const draft of drafts) {
        try {
            // 1. Delete Video Fronm Cloudinary
            await deleteVideoOnCloudinary(draft.videoFile);
            // 2. Delete Video Document from DB
            await Video.findByIdAndDelete(draft._id);
        } catch (error) {
            // If file does not delete on Cloudinary do not delete document from mongoDB 
            console.error(`Draft ${draft._id} cleanup failed:`, error.message);
        }
    }

    console.log(`Draft cleanup done. Checked: ${drafts.length}`);
};

export const startCleanupJob = () => {
    // Run after 6 hours
    cron.schedule("0 */6 * * *", cleanupDrafts);
};