-- MySQL / MariaDB schema for cPanel. Import once via phpMyAdmin.
CREATE TABLE IF NOT EXISTS inquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(40) NULL,
  topic VARCHAR(60) NOT NULL DEFAULT 'general',
  message TEXT NOT NULL,
  language ENUM('en','mn') NOT NULL DEFAULT 'en',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(255) NULL,
  delivery_address VARCHAR(500) NULL,
  notes VARCHAR(1000) NULL,
  items JSON NOT NULL,
  subtotal_mnt INT UNSIGNED NOT NULL,
  payment_method ENUM('pending','qpay','store') NOT NULL DEFAULT 'pending',
  status VARCHAR(30) NOT NULL DEFAULT 'requested',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
