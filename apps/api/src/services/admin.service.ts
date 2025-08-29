import { PrismaClient } from "@prisma/client";
import { Event } from "../models/models";
import cloudinary from "../config/cloudinary";
import { eventSchema } from "../validators/event.validator";
import { da, th } from "zod/v4/locales/index.cjs";

export class AdminService {
    private prisma: PrismaClient;

    constructor() {
        this.prisma = new PrismaClient();
    }

    async getEvent() {
        return this.prisma.events.findMany({
            include: {
                transactions: {
                    select: {eventId: true},
                },
            },
        });
    }

    async getEventsById(event_id: number) {
        return this.prisma.events.findUnique({
            where: { event_id},
        });
    }

    async createEvent(data: Event) {
        const validatedData = eventSchema.parse(data);
        const uploadResponse = await cloudinary.uploader.upload(
            data.image,
            {
                folder: "events",
            }
        );

        return this.prisma.events.create({
            data: {
                title: validatedData.title,
                location: validatedData.location,
                event_date: validatedData.event_date,
                price: Number(validatedData.price),
                capacity: Number(validatedData.capacity),
                description: validatedData.description,
                category: validatedData.category,
                image: uploadResponse.secure_url,
            },
        });
    }

    async updateEvent(event_id: number, data: Event) {
        return this.prisma.events.update({
            where: { event_id },
            data: {
                title: data.title,
                image: data.image,
                description: data.description,
                location: data.location,
                event_date: data.event_date,
                category: data.category,
                price: data.price,
                capacity: data.capacity,
            },
        });
    }

    async deleteEvent(event_id: number) {
        return this.prisma.events.delete({
            where: { event_id },
        });
    }
    
}