import nodemailer, { Transporter } from 'nodemailer'
import { PrismaClient } from '@prisma/client'
import environment from 'dotenv'
import path from 'path';
import ejs from 'ejs'

environment.config();

const prisma = new PrismaClient();

const transporter: Transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendEmail(userId: number, points: number): Promise<void> {
    try {
        const user = await prisma.users.findUnique({
            where: { user_id: userId },
        });
        if (!user) {
            console.error('Usernot found');
            return;
        }
        const userPoints = await prisma.points.findUnique({
            where: { userId: userId },
        });

        if (!userPoints) {
            console.error('Points not found for user');
            return;
        }
        const templatePath = path.join(__dirname, '/views/', 'points.ejs');

        const html = await ejs.renderFile(templatePath, {
            userName: user.username,
            points: points,
            endDate: userPoints.end_date
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Your Points Update',
            html: html,
        };

        await transporter.sendMail(mailOptions);
        console.log('Email send successfully');
    } catch (error) {
        console.error('Error sending email:', error)
    }
}

export default sendEmail