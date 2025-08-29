-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "lily";

-- CreateEnum
CREATE TYPE "lily"."Role" AS ENUM ('admin', 'user');

-- CreateEnum
CREATE TYPE "lily"."Category" AS ENUM ('Paid', 'Free');

-- CreateEnum
CREATE TYPE "lily"."EventStatus" AS ENUM ('Upcoming', 'Complete');

-- CreateEnum
CREATE TYPE "lily"."DisplayStatus" AS ENUM ('Active', 'Inactive');

-- CreateEnum
CREATE TYPE "lily"."Status" AS ENUM ('paid', 'pending');

-- CreateTable
CREATE TABLE "lily"."Users" (
    "user_id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "register_code" TEXT,
    "role" "lily"."Role" NOT NULL DEFAULT 'user',
    "refresh_token" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "lily"."Events" (
    "event_id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "event_date" TIMESTAMP(3) NOT NULL,
    "category" "lily"."Category" NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "capacity" INTEGER NOT NULL,
    "event_status" "lily"."EventStatus" NOT NULL DEFAULT 'Upcoming',
    "display_status" "lily"."DisplayStatus" NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "Events_pkey" PRIMARY KEY ("event_id")
);

-- CreateTable
CREATE TABLE "lily"."Transactions" (
    "transaction_id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "eventId" INTEGER NOT NULL,
    "buyer_name" TEXT NOT NULL,
    "booked_event" TEXT NOT NULL,
    "total_price" DOUBLE PRECISION NOT NULL,
    "status" "lily"."Status" NOT NULL,
    "transaction_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Transactions_pkey" PRIMARY KEY ("transaction_id")
);

-- CreateTable
CREATE TABLE "lily"."Codes" (
    "code_id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "referral_code" TEXT NOT NULL,
    "uses" INTEGER NOT NULL,

    CONSTRAINT "Codes_pkey" PRIMARY KEY ("code_id")
);

-- CreateTable
CREATE TABLE "lily"."Points" (
    "point_id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "points" DOUBLE PRECISION NOT NULL,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),

    CONSTRAINT "Points_pkey" PRIMARY KEY ("point_id")
);

-- CreateTable
CREATE TABLE "lily"."Reviews" (
    "review_id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "eventId" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "name" TEXT DEFAULT 'anonymous',
    "rating" INTEGER NOT NULL,
    "review_text" TEXT NOT NULL,
    "review_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reviews_pkey" PRIMARY KEY ("review_id")
);

-- CreateTable
CREATE TABLE "lily"."Tickets" (
    "ticket_id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "eventId" INTEGER NOT NULL,
    "event_title" TEXT NOT NULL,
    "event_location" TEXT NOT NULL,
    "event_due" TIMESTAMP(3) NOT NULL,
    "event_category" "lily"."Category" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tickets_pkey" PRIMARY KEY ("ticket_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_username_key" ON "lily"."Users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "lily"."Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Codes_userId_key" ON "lily"."Codes"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Codes_referral_code_key" ON "lily"."Codes"("referral_code");

-- CreateIndex
CREATE UNIQUE INDEX "Points_userId_key" ON "lily"."Points"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Reviews_userId_eventId_key" ON "lily"."Reviews"("userId", "eventId");

-- CreateIndex
CREATE UNIQUE INDEX "Tickets_transactionId_key" ON "lily"."Tickets"("transactionId");

-- AddForeignKey
ALTER TABLE "lily"."Transactions" ADD CONSTRAINT "Transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lily"."Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Transactions" ADD CONSTRAINT "Transactions_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "lily"."Events"("event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Codes" ADD CONSTRAINT "Codes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lily"."Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Points" ADD CONSTRAINT "Points_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lily"."Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Reviews" ADD CONSTRAINT "Reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lily"."Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Reviews" ADD CONSTRAINT "Reviews_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "lily"."Events"("event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Tickets" ADD CONSTRAINT "Tickets_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "lily"."Transactions"("transaction_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Tickets" ADD CONSTRAINT "Tickets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lily"."Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lily"."Tickets" ADD CONSTRAINT "Tickets_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "lily"."Events"("event_id") ON DELETE RESTRICT ON UPDATE CASCADE;
