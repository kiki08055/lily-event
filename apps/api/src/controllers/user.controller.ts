import { Request, Response } from "express";
import { UserService } from "../services/user.service";

export class UserController {
    private userService: UserService;

    constructor() {
        this.userService = new UserService();
    }

    async getEvents(req: Request, res: Response) {
        const {
            search = "",
            category = "",
            event_status = "",
            sortBy = "event_date",
            sortOrder = "asc",
            page = 1,
            pageSize = 3,
        } = req.query;

        try {
            const events = await this.userService.getEvents(
                search as string,
                category as "Paid" | "Free",
                event_status as "Upcoming" | "Complete",
                sortBy as "event_date" | "price",
                sortOrder as "asc" | "desc",
                parseInt(page as string),
                parseInt(pageSize as string)
            );

            if (events) {
                res.status(200).send({
                    date: events.data,
                    total: events.total,
                    message: "Event retrieved successfully",
                    status: res.statusCode
                });
            } else {
                res.status(500).send({
                    message: "Failed to retrieve events",
                    status: res.statusCode
                });
            }
        } catch (error) {
            console.error(error);
            res.status(500).send({
                message: "An error occured while retrieved events",
                status: res.statusCode
            });
        }
    }

    async getEventById(req: Request, res: Response) {
        const event_id = parseInt(req.params.event_id);
        const event = await this.userService.getEventById(event_id);

        if (event) {
            res.status(200).send({
                data: event,
                message: "Event retvieved successfully",
                status: res.statusCode
            });
        } else {
            res.status(404).send({
                message: "Event not found",
                status: res.statusCode
            });
        }
    }

    async createReviews(req: Request, res: Response) {
        const review = await this.userService.createReviews(req.body);
        if (review) {
            res.status(201).send({
                data: review,
                message: "Review to create review",
                status: res.statusCode
            });
        } else {
            res.status(400).send({
                message: "Failed to create review",
                status: res.statusCode
            });
        }
    }

    async checkReviewExists(req: Request, res: Response) {
        const { userId, eventId } = req.params;

        const parsedUserId = parseInt(userId);
        const parseEventId = parseInt(eventId);

        try {
            const exists = await this.userService.checkReviewExist(parsedUserId, parseEventId);
            res.json({ exists });
            return
        } catch (error) {
            res.status(500).json({ error: "An error oncurred while checking the review" });
            return
        }
    }

    async getReviewByEventId(req: Request, res: Response) {
        const event_id = parseInt(req.params.event_id);
        const review = await this.userService.getReviewsByEventId(event_id);
        if (review) {
            res.status(200).send({
                data: review,
                message: "reviews retrieved successfully",
                status: res.statusCode
            });
        } else {
            res.status(404).send({
                message: "Reviews not found",
                status: res.statusCode
            });
        }

    }

    async getInfoByUserId(req: Request, res: Response) {
        const { userId } = req.params
        const info = await this.userService.getInfoByUserId(Number(userId));
        if (info) {
            res.status(200).send({
                data: info,
                message: "User info retrieved successfully",
                status: res.statusCode
            });
        } else {
            res.status(404).send({
                message: "User info not found",
                status: res.statusCode
            });
        }
    }

    async getCodeByUserId(req: Request, res: Response) {
        const {userId} = req.params
        const code = await this.userService.getCodeByUserId(Number(userId))
        if (code) {
            res.status(200).send({
                message: `Code with id ${code.userId} was successfully retrieved`,
                data: code,
                status: res.statusCode,
            });
        } else {
            res.status(404).send({
                message: `Failed to retrieve code with id ${userId}`,
                status: res.statusCode,
            });
        }
    }

        async getPointsByUserId(req: Request, res: Response) {
        const {userId} = req.params
        const points = await this.userService.getPointsByUserId(Number(userId))
        if (points) {
            res.status(200).send({
                message: `Code with id ${points.userId} was successfully retrieved`,
                data: points,
                status: res.statusCode,
            });
        } else {
            res.status(404).send({
                message: `Failed to retrieve code with id ${userId}`,
                status: res.statusCode,
            });
        }
    }
}