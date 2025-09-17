-- Vehicles table schema for registered vehicle database
BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_number TEXT NOT NULL UNIQUE,
    owner_name TEXT NOT NULL,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    color TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sample data
INSERT OR IGNORE INTO vehicles (registration_number, owner_name, make, model, year, color) VALUES
('KA01AB1234', 'Rahul Kumar', 'Toyota', 'Corolla', 2018, 'White'),
('MH14CD5678', 'Sneha Patel', 'Honda', 'City', 2020, 'Black');

-- Users table for simple auth (roles: admin, user)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','user')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- seed admin and one normal user (passwords: adminpass, userpass)
INSERT OR IGNORE INTO users (username, password, role) VALUES
('admin', 'adminpass', 'admin'),
('guest', 'userpass', 'user');

COMMIT;
