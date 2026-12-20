CREATE TABLE `households` (
	`host` text PRIMARY KEY NOT NULL,
	`code` text,
	`until` integer NOT NULL,
	`guest` text,
	`link` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `households_code_unique` ON `households` (`code`);--> statement-breakpoint
CREATE UNIQUE INDEX `households_guest_unique` ON `households` (`guest`);