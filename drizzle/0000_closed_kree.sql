CREATE TABLE `companies` (
	`id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`cnpj` varchar(18) NOT NULL,
	`cep` varchar(9) NOT NULL,
	`city` varchar(50) NOT NULL,
	`state` enum('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO') NOT NULL,
	`district` varchar(50) NOT NULL,
	`complement` varchar(50),
	CONSTRAINT `companies_id` PRIMARY KEY(`id`),
	CONSTRAINT `companies_cnpj_unique` UNIQUE(`cnpj`)
);
--> statement-breakpoint
CREATE TABLE `licenses` (
	`id` int NOT NULL,
	`company_id` int,
	`number` varchar(50) NOT NULL,
	`agency` varchar(255) NOT NULL,
	`issued_at` date NOT NULL,
	`expires_at` date NOT NULL,
	CONSTRAINT `licenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `licenses` ADD CONSTRAINT `licenses_company_id_companies_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;