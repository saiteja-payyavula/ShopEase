-- AlterTable
ALTER TABLE "Order" ADD COLUMN "guestTokenHash" CHAR(64);

-- CreateIndex
CREATE INDEX "Order_guestTokenHash_idx" ON "Order"("guestTokenHash");
