-- AlterTable
ALTER TABLE "product_images" ADD COLUMN     "storage_path" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "product_images_storage_path_key" ON "product_images"("storage_path");

