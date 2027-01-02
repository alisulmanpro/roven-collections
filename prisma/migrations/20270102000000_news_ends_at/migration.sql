-- Optional end time for a news item (e.g. a sale). Empty means it shows until switched off.
ALTER TABLE "news_items" ADD COLUMN "ends_at" TIMESTAMP(3);
