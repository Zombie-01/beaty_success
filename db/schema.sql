-- MySQL / MariaDB schema for cPanel. Import once via phpMyAdmin.
CREATE TABLE IF NOT EXISTS inquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(40) NULL,
  topic VARCHAR(60) NOT NULL DEFAULT 'general',
  message TEXT NOT NULL,
  language ENUM('en','mn') NOT NULL DEFAULT 'en',
  handled TINYINT(1) NOT NULL DEFAULT 0,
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

-- /brief submissions. files = [{id, name, group}] referencing brief_files.
CREATE TABLE IF NOT EXISTS brief_submissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  answers LONGTEXT NOT NULL,
  files LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- /brief uploads. The bytes live on disk at <UPLOAD_DIR>/<id>.
CREATE TABLE IF NOT EXISTS brief_files (
  id CHAR(36) NOT NULL PRIMARY KEY,
  grp VARCHAR(40) NOT NULL,
  name VARCHAR(200) NOT NULL,
  mime VARCHAR(120) NOT NULL,
  size INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- /admin product edits (price, sale price, hidden, sold out, short text), JSON per slug.
CREATE TABLE IF NOT EXISTS product_overrides (
  slug VARCHAR(120) NOT NULL PRIMARY KEY,
  data LONGTEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Questions asked in the site chat (answer is NULL when the AI was unavailable).
CREATE TABLE IF NOT EXISTS chat_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
