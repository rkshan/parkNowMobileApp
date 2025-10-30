-- ParkNow Database Schema
-- MySQL 8.0+

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS spots;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Parking spots table
CREATE TABLE spots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    price_per_hour DOUBLE DEFAULT 0.00,
    sensor_id VARCHAR(255) NULL,
    address VARCHAR(500),
    spot_type ENUM('street', 'garage', 'lot', 'private') DEFAULT 'street',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_location (latitude, longitude),
    INDEX idx_available (is_available),
    INDEX idx_spot_type (spot_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reservations table
CREATE TABLE reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    spot_id INT NOT NULL,
    start_at DATETIME NOT NULL,
    end_at DATETIME NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'expired') DEFAULT 'pending',
    total_price DOUBLE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_spot_time (spot_id, start_at, end_at),
    INDEX idx_user_id (user_id),
    INDEX idx_spot_id (spot_id),
    INDEX idx_status (status),
    INDEX idx_time_range (start_at, end_at),
    INDEX idx_spot_time (spot_id, start_at, end_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (spot_id) REFERENCES spots(id) ON DELETE CASCADE,
    CONSTRAINT chk_dates CHECK (end_at > start_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages/Notifications table
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    type VARCHAR(50) NOT NULL,
    payload JSON,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_read (is_read),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create a view for active reservations
CREATE OR REPLACE VIEW active_reservations AS
SELECT 
    r.*,
    u.name as user_name,
    u.email as user_email,
    s.title as spot_title,
    s.latitude,
    s.longitude
FROM reservations r
JOIN users u ON r.user_id = u.id
JOIN spots s ON r.spot_id = s.id
WHERE r.status IN ('pending', 'confirmed')
    AND r.end_at > NOW();

-- Create a view for available spots
CREATE OR REPLACE VIEW available_spots AS
SELECT 
    s.*,
    COUNT(r.id) as total_reservations,
    MAX(r.end_at) as last_reserved_until
FROM spots s
LEFT JOIN reservations r ON s.id = r.spot_id 
    AND r.status IN ('pending', 'confirmed')
    AND r.end_at > NOW()
WHERE s.is_available = TRUE
GROUP BY s.id;
