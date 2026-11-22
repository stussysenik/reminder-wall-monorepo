CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`text` text NOT NULL,
	`source` text NOT NULL,
	`created_at` text NOT NULL,
	`due_at` text,
	`status` text DEFAULT 'open' NOT NULL,
	`media` text
);
