import { Prisma, PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { User } from '../models/models'
import { registerSchema } from '../validators/register.validator'
import { loginSchema } from '../validators/login.validator'
import jwt, { JwtPayload } from 'jsonwebtoken'
import { th } from 'zod/v4/locales/index.cjs'


const JWT_SECRET = process.env.JWT_SECRET as string;

export class AuthService {
    private prisma: PrismaClient

    constructor() {
        this.prisma = new PrismaClient();
    }

    private generateReferralCode(length: number = 6): string {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            const randonIndex = Math.floor(Math.random() * characters.length);
            result += characters.charAt(randonIndex);
        }
        return result;
    }

    async register(data: User) {
        const validatedData = registerSchema.parse(data);
        const hashedPassword = await bcrypt.hash(data.password, 10);

        let referrerId: number | null = null;
        let referredPoints = 0;

        //cek jika ada kode register (reffferal code) klo tersedia

        if (data.register_code) {
            const referralCodeData = await this.prisma.codes.findUnique({
                where: { referral_code: data.register_code },
                include: { user: true },
            });

            if (referralCodeData) {
                referrerId = referralCodeData.userId;

                //cek jika code refferal masih bisa d gunakan
                if (referralCodeData.uses <= 0) {
                    return { success: false, message: "Referral code has remaining uses" }
                }

                //check currrent points for the referrer

                const existingPoints = await this.prisma.points.findUnique({
                    where: { userId: referrerId},
                });

                referredPoints = 1000; //point untuk referrer

                //update points based on existing value
                if (existingPoints && existingPoints.points === 0) {
                    //if points are 0, set start_date and end_date
                    await this.prisma.points.update({
                        where: { userId: referrerId },
                        data: {
                            points: referredPoints,
                            start_date: new Date(),
                            end_date: new Date(Date.now() + 90 * 24 * 60 * 1000), //point expire in 3 months
                        },
                    });
                } else {
                    // mupdate point yang ada
                    await this.prisma.points.update({
                        where: { userId: referrerId },
                        data: {
                            points: (existingPoints ? existingPoints.points : 0) + referredPoints,
                        },
                    });
                }
                
                // Decrement the referral code uses
                await this.prisma.codes.update({
                    where: { referral_code: data.register_code },
                    data: {
                        uses: referralCodeData.uses - 1,
                    },
                });
            } else {
                return { success: false, message: "Invalid referral code"};
            }
        }

        //Create the new user
        const newUser = await this.prisma.users.create({
            data: {
                username: validatedData.username,
                email: validatedData.email,
                password: hashedPassword,
                role: data.role,
                register_code: data.register_code,
            },
        });

        //create an entry in the Points table
        const initialPoints = data.register_code ? 1500 : 0;
        const pointsData = {
            userId: newUser.user_id,
            points: initialPoints,
            ...(data.register_code ? {
                start_date: new Date(),
                end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
            } : {
                start_date: null,
                end_date: null,
            }),
        };

        await this.prisma.points.create ({
            data: pointsData,
        });

        //generate a new unique referal code
        let newReferralCode: string = "";
        let isUnique = false;
        while (!isUnique) {
            newReferralCode = this.generateReferralCode();
            const existingCode = await this.prisma.codes.findUnique({
                where: { referral_code: newReferralCode},
            });
            isUnique = !existingCode;
        }

        await this.prisma.codes.create ({
            data: {
                userId: newUser.user_id,
                referral_code: newReferralCode,
                uses: 3,
            },
        });

        return {
            success: true,
            userId: newUser.user_id,
            referreralCode: newReferralCode,
            initialPoints: initialPoints,
            referredPointsAdded: referredPoints,
            referrerId: referrerId,
        };
    }

    async login(username: string, password: string) {
        const data = { username, password };

        const validatedData = loginSchema.parse(data);
        const user = await this.prisma.users.findUnique({
            where: {
                username: validatedData.username,
            }
        });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return { success: false, message: "Invalid credentials"};
        }
        const accessToken = jwt.sign({ id: user.user_id, role: user.role }, JWT_SECRET, {
         expiresIn: "1h",
        });
        const refreshToken = jwt.sign({ id: user.user_id, role: user.role }, JWT_SECRET,{
        });
        await this.prisma.users.update({
            where: {
                user_id: user.user_id,
            },
            data: {
                refresh_token: refreshToken,
            }
        });
        return { success: true, accessToken, refreshToken, user};
    }

    async refreshToken(token: string) {
        try {
            const decoded = jwt.verify(token,JWT_SECRET) as JwtPayload
            const user = await this.prisma.users.findUnique({
                where: {
                    user_id: decoded.id,
                }
            });
            if(!user) {
                throw new Error("Invalid refresh token");
            }
            const accessToken = jwt.sign(
                { id: user.user_id, role: user.role },
                JWT_SECRET,
                { expiresIn: "1h"}
            );
            return accessToken;
        } catch (error) {
            throw new Error("Invalid refresh token")
        }
    }

}