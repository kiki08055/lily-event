import { title } from "process";
import { z as validate } from "zod";

export const eventSchema = validate.object({
    title: validate.string().min(1, "Title is required"),
    price: validate.number().nonnegative("price must not be negative"),
    capacity: validate.number().positive("capacity must be positive"),
    description: validate.string().min(1, "Description must not be empaty"),
    category: validate.enum(["Paid", "Free"]),
    location: validate.string().min(1,"Location is required"),
    event_date: validate.date().min(new Date(), "Date must be in the feature"),
    image: validate.string().min(1, "URL is required"),
});