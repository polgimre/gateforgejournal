-- Adatbázis létrehozása
CREATE DATABASE IF NOT EXISTS gateforgejournal;
USE gateforgejournal;

-- ═════════════════════════════════════════════════════════════
-- FELHASZNÁLÓK TÁBLA
-- ═════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ═════════════════════════════════════════════════════════════
-- KATEGÓRIÁK TÁBLA (felhasználó per)
-- ═════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#808080',
    type ENUM('task', 'todo', 'both') DEFAULT 'both',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ═════════════════════════════════════════════════════════════
-- FELADATOK TÁBLA (határidős - felhasználó per)
-- ═════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATETIME,
    priority TINYINT DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
    completed BOOLEAN DEFAULT false,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ═════════════════════════════════════════════════════════════
-- TO DO LISTA TÁBLA (felhasználó per)
-- ═════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS todos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority TINYINT DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
    completed BOOLEAN DEFAULT false,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ═════════════════════════════════════════════════════════════
-- MEGJEGYZÉS: Mintaadatok automatikusan jönnek létre a regisztráció során!
-- ═════════════════════════════════════════════════════════════

-- OPCIONÁLIS: Teszt felhasználó létrehozása (jelszó: password123)
-- INSERT INTO users (username, email, password_hash, first_name, last_name)
-- VALUES ('testuser', 'test@example.com', '482c811da5d5b4bc6d497ffa98491e38', 'Test', 'User');
