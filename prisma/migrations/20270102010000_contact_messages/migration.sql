-- CreateEnum
CREATE TYPE "ContactTopic" AS ENUM ('order', 'collab', 'wholesale', 'feedback', 'other');

-- CreateTable
CREATE TABLE "contact_messages" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "topic" "ContactTopic" NOT NULL,
    "message" TEXT NOT NULL,
    "handled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "contact_messages_handled_created_at_idx" ON "contact_messages"("handled", "created_at");

-- Same rule as the other tables: block Supabase's public REST API, Prisma is not affected.
ALTER TABLE "contact_messages" ENABLE ROW LEVEL SECURITY;
