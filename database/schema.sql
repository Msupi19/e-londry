-- ============================================
-- E-LONDRI Database Schema
-- Laundry Marketplace Platform
-- ============================================

CREATE DATABASE IF NOT EXISTS e_londri;
USE e_londri;

-- ============================================
-- USERS TABLE
-- ============================================
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  role ENUM('user', 'partner', 'admin') DEFAULT 'user',
  address TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- SERVICES TABLE
-- ============================================
CREATE TABLE services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partner_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price_per_kg DECIMAL(10,2) NOT NULL,
  category ENUM('regular', 'express', 'premium', 'dry_clean') DEFAULT 'regular',
  estimated_days INT DEFAULT 3,
  image_url VARCHAR(255) DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (partner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  service_id INT NOT NULL,
  weight_kg DECIMAL(5,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'confirmed', 'picked_up', 'washing', 'drying', 'ironing', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
  notes TEXT DEFAULT NULL,
  pickup_address TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- SEED DATA
-- Passwords are hashed with bcrypt (10 rounds)
-- We insert placeholder hashes; the setup script will rehash them
-- ============================================

-- NOTE: Run "node database/seed.js" after creating tables to insert
-- properly hashed seed data. OR use these pre-set values
-- (the app includes a seeder script for correct bcrypt hashes).

-- Temporary plain inserts - the seed.js script handles proper hashing
