-- HomeCast database initialization
CREATE DATABASE IF NOT EXISTS `homecast` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `homecast`;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(20),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Agents table
CREATE TABLE IF NOT EXISTS `agents` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100),
  `email` VARCHAR(255) UNIQUE,
  `password` VARCHAR(255),
  `phone_number` VARCHAR(20),
  `license_id` VARCHAR(100),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default agent
INSERT INTO `agents` (`id`, `name`, `email`, `password`, `phone_number`, `license_id`) 
VALUES (1, 'Wei Jie', 'wei.jie@homecast.com', '$2b$10$308vbk1QJPOUUI4TDNOy2eHIPNx05JrzV/GsCLbCF5MyY1bBDTlnO', '+6591234567', 'L1234567A')
ON DUPLICATE KEY UPDATE 
  `name` = 'Wei Jie',
  `email` = 'wei.jie@homecast.com',
  `password` = '$2b$10$308vbk1QJPOUUI4TDNOy2eHIPNx05JrzV/GsCLbCF5MyY1bBDTlnO',
  `phone_number` = '91234567',
  `license_id` = 'L1234567A';

-- Admins table
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100),
  `email` VARCHAR(255) UNIQUE,
  `password` VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default admin (password: homecast)
INSERT INTO `admins` (`id`, `name`, `email`, `password`) 
VALUES (1, 'admin', 'admin@homecast.com', '$2b$10$1aZMFNlqSgTxIcs6jA4mXukMF2jF2l.kgtG7OuI0ee/C2aLYx8qDm')
ON DUPLICATE KEY UPDATE 
  `name` = 'admin',
  `email` = 'admin@homecast.com',
  `password` = '$2b$10$1aZMFNlqSgTxIcs6jA4mXukMF2jF2l.kgtG7OuI0ee/C2aLYx8qDm';

-- Properties table (with agent_id)
CREATE TABLE IF NOT EXISTS `properties` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `agent_id` INT NOT NULL DEFAULT 1,
  `property_type` VARCHAR(20),
  `month` VARCHAR(20),
  `town` VARCHAR(100),
  `flat_type` VARCHAR(50),
  `block` VARCHAR(10),
  `street_name` VARCHAR(255),
  `storey_range` VARCHAR(20),
  `floor_area_sqm` INT,
  `flat_model` VARCHAR(100),
  `lease_commence_date` INT,
  `remaining_lease` VARCHAR(50),
  `resale_price` DECIMAL(12, 2),
  `latitude` DECIMAL(10, 8),
  `longitude` DECIMAL(11, 8),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_agent_id` (`agent_id`),
  INDEX `idx_property_type` (`property_type`),
  INDEX `idx_town` (`town`),
  INDEX `idx_flat_type` (`flat_type`),
  INDEX `idx_price` (`resale_price`),
  INDEX `idx_coordinates` (`latitude`, `longitude`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Favourites table
CREATE TABLE IF NOT EXISTS `favourites` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `property_id` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_property` (`user_id`, `property_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- MRT Exits table
CREATE TABLE IF NOT EXISTS `mrt_exits` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exit_code` VARCHAR(50) NOT NULL,
  `station_name` VARCHAR(255) NOT NULL,
  `exit_letter` VARCHAR(10),
  `latitude` DECIMAL(10, 8) NOT NULL,
  `longitude` DECIMAL(11, 8) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_coords` (`latitude`, `longitude`),
  UNIQUE KEY `unique_exit` (`exit_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Parks table
CREATE TABLE IF NOT EXISTS `parks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `park_name` VARCHAR(255) NOT NULL,
  `latitude` DECIMAL(10, 8) NOT NULL,
  `longitude` DECIMAL(11, 8) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_park` (`park_name`, `latitude`, `longitude`),
  INDEX `idx_coordinates` (`latitude`, `longitude`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Gyms table
CREATE TABLE IF NOT EXISTS `gyms` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `gym_name` VARCHAR(255) NOT NULL,
  `latitude` DECIMAL(10, 8) NOT NULL,
  `longitude` DECIMAL(11, 8) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_gym` (`gym_name`, `latitude`, `longitude`),
  INDEX `idx_coordinates` (`latitude`, `longitude`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Clinics table
CREATE TABLE IF NOT EXISTS `clinics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clinic_name` VARCHAR(255) NOT NULL,
  `latitude` DECIMAL(10, 8) NOT NULL,
  `longitude` DECIMAL(11, 8) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_clinic` (`clinic_name`, `latitude`, `longitude`),
  INDEX `idx_coordinates` (`latitude`, `longitude`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Schools table
CREATE TABLE IF NOT EXISTS `schools` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `school_name` VARCHAR(255) NOT NULL,
  `address` VARCHAR(255),
  `postal_code` VARCHAR(16),
  `latitude` DOUBLE,
  `longitude` DOUBLE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Hawker Centres table
CREATE TABLE IF NOT EXISTS `hawker_centres` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `latitude` DECIMAL(10, 8) NOT NULL,
  `longitude` DECIMAL(11, 8) NOT NULL,
  `address_myenv` VARCHAR(255),
  `description` VARCHAR(500),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_hawker` (`name`, `latitude`, `longitude`),
  INDEX `idx_coordinates` (`latitude`, `longitude`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Inquiries table
CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `agent_id` INT NOT NULL,
  `property_id` INT NOT NULL,
  `customer_name` VARCHAR(191) NOT NULL,
  `customer_email` VARCHAR(191) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `message` TEXT,
  `status` ENUM('new', 'read', 'replied') DEFAULT 'new',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_agent_id` (`agent_id`),
  INDEX `idx_property_id` (`property_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`agent_id`) REFERENCES `agents`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;