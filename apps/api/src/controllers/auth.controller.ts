import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
import { User } from "../models/models";
import { loginSchema } from "../validators/login.validator";

export class AuthController {
    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    async register(req: Request, res: Response) {
        try {
            const user: User = req.body;
            const data = await this.authService.register(user);

            if (data.success) {
                res.status(201).send({
                    message: "Successfully registered",
                    status: res.statusCode,
                    data: {
                        userId: data.userId,
                        referralCode: data.referreralCode,
                        initialPoints: data.initialPoints,
                        referrerPointsAdded: data.referredPointsAdded,
                    },
                });
            } else {
                res.status(400).send({
                    message: data.message,
                    status: res.statusCode,
                });
            }
        } catch (error) {
            console.error(error);
            res.status(400).send({
                message: "Failed to register. Please try again later.",
                status: res.statusCode,
            });
        }
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const result = loginSchema.safeParse(req.body);

            if (!result.success) {
                // langsung aman, karena TS tahu result.error adalah ZodError
                const messages = result.error.issues.map((issue) => issue.message);

                res.status(400).send({
                    message: messages.join(", "),
                    status: res.statusCode,
                });
                return;
            }

            const { username, password } = result.data; // <-- langsung pake data yg valid
            const { accessToken, refreshToken, user } = await this.authService.login(username, password);

            if (accessToken && refreshToken && user) {
                res.status(200).send({
                    data: { user, accessToken, refreshToken },
                    message: "Login successful",
                    status: res.statusCode,
                });
            } else {
                res.status(401).send({
                    message: "Invalid credentials",
                    status: res.statusCode,
                });
            }
        } catch (error) {
            console.error("Login error:", error);
            res.status(500).send({
                message: "An unexpected error occured. Please try again later.",
                status: res.statusCode,
            });
        }
    }


    async refreshToken(req: Request, res: Response) {
        const { refreshToken } = req.body;
        const data = await this.authService.refreshToken(refreshToken)
        if (data) {
            res.status(200).send({
                data: {
                    refreshToken: data
                },
                message: "Token update",
                status: res.statusCode,
            })
        }
    }
}