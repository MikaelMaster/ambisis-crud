ALTER TABLE `licenses` MODIFY COLUMN `issued_at` datetime NOT NULL;--> statement-breakpoint
ALTER TABLE `licenses` MODIFY COLUMN `expires_at` datetime NOT NULL;