CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`programId` int NOT NULL,
	`tier` enum('basic','priority','concierge') NOT NULL,
	`status` enum('pending','submitted','under_review','approved','rejected') DEFAULT 'pending',
	`paymentId` varchar(255),
	`paymentStatus` enum('pending','completed','failed') DEFAULT 'pending',
	`amount` decimal(10,2),
	`profileData` json,
	`documentsUploaded` json DEFAULT (json_array()),
	`progress` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`name` text,
	`phone` varchar(20),
	`nationality` varchar(100),
	`profession` varchar(255),
	`income` varchar(50),
	`interestedCountries` json DEFAULT (json_array()),
	`applicationTier` enum('basic','priority','concierge'),
	`applicationCount` int DEFAULT 0,
	`totalSpent` decimal(10,2) DEFAULT '0',
	`leadQuality` enum('high','medium','low') DEFAULT 'medium',
	`exported` boolean DEFAULT false,
	`exportedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `programs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`country` varchar(100) NOT NULL,
	`flag` varchar(10) NOT NULL,
	`region` varchar(100) NOT NULL,
	`description` text,
	`grantMin` int,
	`grantMax` int,
	`grantCurrency` varchar(10) DEFAULT 'USD',
	`eligibilityTags` json DEFAULT (json_array()),
	`imageUrl` text,
	`disneyNearby` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `programs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `savedApplications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`programId` int NOT NULL,
	`matchScore` int DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `savedApplications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tier` enum('free','premium') DEFAULT 'free',
	`stripeSubscriptionId` varchar(255),
	`status` enum('active','canceled','past_due') DEFAULT 'active',
	`monthlyPrice` decimal(10,2),
	`renewalDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nationality` varchar(100),
	`profession` varchar(255),
	`experience` int,
	`income` varchar(50),
	`skills` json DEFAULT (json_array()),
	`languages` json DEFAULT (json_array()),
	`goals` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `userProfiles_userId_unique` UNIQUE(`userId`)
);
