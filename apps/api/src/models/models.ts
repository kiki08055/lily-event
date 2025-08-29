export interface User {
    user_id?: number;
    username: string;
    email: string;
    password: string;
    register_code?: string;
    role?: Role;
}

export enum Role {
    user = "user",
    admin = "admin"
}

export interface Event {
    event_id?: number;
    title: string;
    image: string;
    description: string;
    location: string;
    event_date: Date;
    category: Category;
    price: number;
    capacity: number;
    event_status?: EventStatus[];
    display_status?: DisplayStatus[];
    created_at?: Date;
    update_at?: Date;
}

export enum Category {
   Paid = "Paid",
   free = "Free"
}

export enum EventStatus {
    Upcoming = "Upcoming",
    Completed = "Completed"
}

export enum DisplayStatus {
    Active = "Active",
    Inactive = "Inactive"
}

export interface Transaction {
    transaction_id?: number;
    userId: number;
    eventId: number;
    buyer_name?: string;
    booked_event?: string;
    total_price?: number;
    status?: Status[];
    transaction_date: Date;
}

export enum Status {
    paid = "paid",
    pending = "pending"
}

export interface Codes {
    code_id?: number;
    userId: number;
    referral_code?: string;
    uses?: number
}

export interface Points {
    point_id?: number;
    userId: number;
    points?: Date;
    end_date: Date;
}

export interface Reviews {
    review_id?: number;
    userId: number,
    eventId: number,
    subject: string,
    name: string,
    rating: number,
    review_text: string;
    review_date?: Date;
}

export interface Tickets {
    ticket_id?: number;
    transactionId: number;
    userId?: number;
    eventId?: number;
    event_title?: string;
    event_location?: string;
    event_due?: Date;
    event_category?: Category[];
    created_at?: Date;
}

export interface LoginResponse {
    message: string;
    status: number;
    data?: {
        user: User;
        accessToke: string;
        refreshToken: string;
    }
}