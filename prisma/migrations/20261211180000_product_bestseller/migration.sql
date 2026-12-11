-- Products the owner marks as bestsellers ("Najprodavanije" on the homepage).
-- Additive only: existing rows get false, nothing is dropped.
ALTER TABLE "Product" ADD COLUMN "bestseller" BOOLEAN NOT NULL DEFAULT false;
