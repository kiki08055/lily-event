import {z as validate} from "zod";

export const reviewSchema = validate.object({
    subject: validate.string().min(1, "Subject is required"),
    rating: validate.number().positive("Rating is required"),
    review_text: validate.string().min(1,"Review must not be empty")
})