import { PrismaClient } from "@prisma/client";
import { Reviews } from "../models/models";
import { reviewSchema } from "../validators/review.validator";

export class UserService {
    private prisma: PrismaClient;

    constructor() {
        this.prisma = new PrismaClient();
    }

    async getEvents(
        search: string = "",
        category: "Paid" | "Free",
        event_status: "Upcoming" | "Complete",
        sortBy: "event_date" | "price",
        sortOrder: "asc" | "desc",
        page: number = 1,
        pageSize: number = 5
    ) {
        const events = await this.prisma.events.findMany({
            where: {
                title: {
                    contains: search,
                    mode: "insensitive",
                },
                ...(category && {
                    category: category,
                }),
                ...(event_status && {
                    event_status: event_status,
                }),
            },
            orderBy: {
                [sortBy]: sortOrder,
            },
            skip: (page - 1) * pageSize,
            take: pageSize,
        });

        const totalEvents = await this.prisma.events.count({
            where: {
                title: {
                    contains: search,
                    mode: "insensitive",
                },
                ...(category && {
                    category: category,
                }),
                ...(event_status && {
                    event_status: event_status,
                }),
            },
        });

        return {
            data: events,
            total: totalEvents,
        };
    }

    async getEventById(event_id: number) {
        return this.prisma.events.findUnique({
            where: {
                event_id: event_id,
            },
        });
    }

    async createReviews(data: Reviews) {
        const validatedData = reviewSchema.parse(data)

        const attendance = await this.prisma.tickets.findFirst({
            where: {
                userId: data.userId,
                eventId: data.eventId,
            },
        });

        if (!attendance) {
            throw new Error("User has not attended this event, cannot leave a review.");
        }

        return this.prisma.reviews.create({
            data: {
                userId: data.userId,
                eventId: data.eventId,
                subject: validatedData.subject,
                name: data.name || 'anonymous',
                rating: validatedData.rating,
                review_text: validatedData.review_text,
            },
        });
    }

    async checkReviewExist(userId: number, eventId: number): Promise<boolean> {
        try {
            const review = await this.prisma.reviews.findUnique({
                where: {
                    userId_eventId: {
                        userId,
                        eventId
                    }
                }
            });
            return review ? true : false;
        } catch (error) {
            throw new Error('Error checking review existence: ' + error);
        }
    }

    async getReviewsByEventId(event_id: number) {
        return this.prisma.reviews.findMany({
            where: {
                eventId: event_id,
            },
        });
    }

    async getInfoByUserId (userId: number) {
        return this.prisma.users.findUnique({
            where: { user_id: userId},
        });
    }
        async getCodeByUserId (userId: number) {
        return this.prisma.codes.findUnique({
            where: { userId: userId},
        });
    }
        async getPointsByUserId (userId: number) {
        return this.prisma.points.findUnique({
            where: { userId: userId},
        });
    }
}