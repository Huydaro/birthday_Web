CREATE DATABASE IF NOT EXISTS romantic_newyear
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE romantic_newyear;

CREATE TABLE girlfriend_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    girlfriend_name VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    new_year_wishes TEXT,
    favorite_memory TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE gifts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    gift_name VARCHAR(150) NOT NULL,
    gift_description TEXT NOT NULL,
    romantic_message TEXT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE gift_assignments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    visitor_token CHAR(36) NOT NULL,
    box_number TINYINT UNSIGNED NOT NULL,
    gift_id INT NOT NULL,
    opened BOOLEAN DEFAULT FALSE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_box (visitor_token, box_number),
    UNIQUE KEY unique_gift (visitor_token, gift_id),
    FOREIGN KEY (gift_id) REFERENCES gifts(id)
) ENGINE=InnoDB;

CREATE TABLE gift_open_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    visitor_token CHAR(36) NOT NULL,
    gift_id INT NOT NULL,
    opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (gift_id) REFERENCES gifts(id),
    UNIQUE KEY unique_open (visitor_token, gift_id)
) ENGINE=InnoDB;

CREATE TABLE celebration_events (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    visitor_token CHAR(36),
    event_name VARCHAR(100) NOT NULL,
    event_details JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO gifts
(gift_name, gift_description, romantic_message)
VALUES
(
    'Romantic Love Letter 💌',
    'A letter filled with all the love in my heart.',
    'No matter how many years pass, I will always find new reasons to love you.'
),
(
    'Special Couple Surprise ❤️',
    'A beautiful surprise waiting for us.',
    'My favorite place in this world will always be beside you.'
),
(
    'New Year Promise 🎁',
    'A promise for our beautiful future together.',
    'I promise to keep choosing you, loving you, and building beautiful memories with you.'
);