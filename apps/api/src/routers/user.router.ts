import { Router } from "express";
import { UserController } from "../controllers/user.controller";


const router = Router();
const userController = new UserController();

router.get(
    "/info/:userId", userController.getInfoByUserId.bind(userController)
);

router.get(
    "/code/:userId", userController.getCodeByUserId.bind(userController)
);

router.get(
    "/points/:userId", userController.getPointsByUserId.bind(userController)
);

router.get("/events", userController.getEvents.bind(userController));
router.get("/events/:event_id", userController.getEventById.bind(userController));
router.get("/reviews/:event_id", userController.getReviewByEventId.bind(userController));

router.post("/reviews", userController.createReviews.bind(userController));
router.get("/reviewa/exists/:userId/:eventId", userController.getReviewByEventId.bind(userController));

export default router;