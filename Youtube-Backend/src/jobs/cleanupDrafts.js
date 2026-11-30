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
      const isDeleted = await deleteVideoOnCloudinary(draft.videoFile);
      if (!isDeleted) {
        console.error(
          `Draft ${draft._id}: Cloudinary delete failed, will retry next run`,
        );
        continue; // Donot delete DB document if cloudinary fails
      }
      await Video.findByIdAndDelete(draft._id);
    } catch (error) {
      console.error(`Draft ${draft._id} cleanup failed:`, error.message);
    }
  }

  console.log(`Draft cleanup done. Checked: ${drafts.length}`);
};

export const startCleanupJob = () => {
  // After every 6 hours it will run
  cron.schedule("0 */6 * * *", cleanupDrafts);
};
