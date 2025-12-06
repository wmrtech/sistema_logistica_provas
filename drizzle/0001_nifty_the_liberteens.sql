CREATE TABLE `alocacoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provaId` int NOT NULL,
	`funcionarioId` int NOT NULL,
	`salaId` int,
	`tipo` enum('aplicador','fiscal') NOT NULL,
	`notificado` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `alocacoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `disponibilidades` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provaId` int NOT NULL,
	`funcionarioId` int NOT NULL,
	`disponivel` boolean NOT NULL,
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `disponibilidades_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `funcionarios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`telefone` varchar(20),
	`tipo` enum('aplicador','fiscal') NOT NULL,
	`experiencia` int DEFAULT 0,
	`ativo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `funcionarios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ocorrencias` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provaId` int NOT NULL,
	`salaId` int,
	`funcionarioId` int,
	`descricao` text NOT NULL,
	`tipo` enum('atraso','falta','problema_tecnico','indisciplina','outro') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ocorrencias_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prova_salas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provaId` int NOT NULL,
	`salaId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prova_salas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prova_turmas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provaId` int NOT NULL,
	`turmaId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prova_turmas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `provas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`data` datetime NOT NULL,
	`horario` varchar(10) NOT NULL,
	`tipoProvaId` int NOT NULL,
	`status` enum('planejada','em_andamento','concluida','cancelada') NOT NULL DEFAULT 'planejada',
	`linkPublico` varchar(255),
	`distribuicaoRealizada` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `provas_id` PRIMARY KEY(`id`),
	CONSTRAINT `provas_linkPublico_unique` UNIQUE(`linkPublico`)
);
--> statement-breakpoint
CREATE TABLE `salas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`capacidade` int NOT NULL,
	`bloco` varchar(50),
	`localizacao` text,
	`ativa` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `salas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tipos_prova` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`duracao` int NOT NULL,
	`requisitos` text,
	`ativo` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tipos_prova_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `turmas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`curso` varchar(255),
	`quantidadeAlunos` int NOT NULL,
	`ativa` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `turmas_id` PRIMARY KEY(`id`)
);
