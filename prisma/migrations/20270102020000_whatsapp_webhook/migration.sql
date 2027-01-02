-- CreateTable
CREATE TABLE "whatsapp_contacts" (
    "number" TEXT NOT NULL,
    "last_inbound_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "whatsapp_contacts_pkey" PRIMARY KEY ("number")
);

-- CreateTable
CREATE TABLE "whatsapp_queue" (
    "id" SERIAL NOT NULL,
    "to" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "whatsapp_queue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "whatsapp_queue_to_created_at_idx" ON "whatsapp_queue"("to", "created_at");

-- Same rule as the other tables: block Supabase's public REST API, Prisma is not affected.
ALTER TABLE "whatsapp_contacts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "whatsapp_queue" ENABLE ROW LEVEL SECURITY;
