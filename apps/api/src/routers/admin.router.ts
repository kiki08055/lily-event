import { Router } from "express";
import { AdminController } from "../controllers/admin.controller";
import upload from "../middlewares/upload.middleware";

const router = Router();
const adminController = new AdminController();

router.get("/events",adminController.getEvents.bind(adminController));
router.get("/events/:id", adminController.getEventsById.bind(adminController));
router.post("/events", upload.single("image"), adminController.createEvent.bind(adminController));
router.put("/events/:id",adminController.updateEvent.bind(adminController));
router.delete("/event/:id",adminController.deleteEvent.bind(adminController));

export default router