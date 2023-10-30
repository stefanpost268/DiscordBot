-- CreateTable
CREATE TABLE `glucose` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mmol/l` FLOAT NOT NULL,
    `mg/dl` INTEGER NOT NULL,
    `time` DATETIME(0) NOT NULL,

    UNIQUE INDEX `Date`(`time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user` (
    `id` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
