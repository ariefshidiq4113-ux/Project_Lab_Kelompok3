import { Router } from "express";
import { activityController } from "../controllers/activity.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", activityController.getAllEvents);
router.get("/:id", activityController.getEventById);
router.post("/", requireAuth, requireAdmin, activityController.createEvent);
router.put("/:id", requireAuth, requireAdmin, activityController.updateEvent);
router.patch("/:id/status", requireAuth, requireAdmin, activityController.updateEventStatus);
router.delete("/:id", requireAuth, requireAdmin, activityController.deleteEvent);

export default router;
