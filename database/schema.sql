-- Adatbázis létrehozása
CREATE DATABASE IF NOT EXISTS gateforgejournal;
USE gateforgejournal;

-- Kategóriák tábla
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#808080',
    type ENUM('task', 'todo', 'both') DEFAULT 'both',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Feladatok tábla (határidős)
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATE,
    priority TINYINT DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
    completed BOOLEAN DEFAULT false,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- To do lista tábla
CREATE TABLE IF NOT EXISTS todos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority TINYINT DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
    completed BOOLEAN DEFAULT false,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Mintakategóriák
INSERT INTO categories (name, color, type) VALUES
('Személyes', '#4299E1', 'both'),
('Munka', '#48BB78', 'both'),
('Iskola', '#F56565', 'task'),
('Bevásárlás', '#ED8936', 'todo'),
('Sport', '#9F7AEA', 'both');

-- Mintafeladatok
INSERT INTO tasks (title, description, due_date, priority, category_id) VALUES
('Beadandó leadása', 'Matek házi beadása', DATE_ADD(CURDATE(), INTERVAL 3 DAY), 3, 3),
('Értekezlet', 'Heti csapat meeting', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 2, 2),
('Szülinapi ajándék', 'Gondolkodni kell rajta', DATE_ADD(CURDATE(), INTERVAL 7 DAY), 1, 1);

-- Mintatodók
INSERT INTO todos (title, description, priority, category_id) VALUES
('Kenyeret venni', 'A pékségben szoktam', 2, 4),
('Edzés', 'Futás 30 perc', 3, 5),
('Könyvtár', 'Visszavinni a könyveket', 2, 3);