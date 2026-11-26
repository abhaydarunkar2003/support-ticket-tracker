CREATE DATABASE IF NOT EXISTS support_tickets;
USE support_tickets;

CREATE TABLE IF NOT EXISTS tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
    status VARCHAR(20) NOT NULL DEFAULT 'Open',
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT NOT NULL,
    previous_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    changed_at DATETIME NOT NULL,
    CONSTRAINT fk_ticket_history
        FOREIGN KEY (ticket_id) REFERENCES tickets(id)
        ON DELETE CASCADE
);

INSERT INTO tickets (subject, description, category, priority, status, created_at) VALUES
('VPN not connecting', 'Unable to connect to office VPN from home network', 'Network', 'High', 'Open', NOW()),
('Invoice amount mismatch', 'Last month billing statement shows extra charge', 'Billing', 'Medium', 'In Progress', NOW()),
('Password reset email delayed', 'Reset password mail arrives after 20 minutes', 'Account', 'Low', 'Resolved', NOW());

INSERT INTO status_history (ticket_id, previous_status, new_status, changed_at) VALUES
(1, NULL, 'Open', NOW()),
(2, NULL, 'Open', NOW()),
(2, 'Open', 'In Progress', NOW()),
(3, NULL, 'Open', NOW()),
(3, 'Open', 'In Progress', NOW()),
(3, 'In Progress', 'Resolved', NOW());