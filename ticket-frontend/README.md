# Support Ticket Tracker

A web application to create support tickets, filter them, update their status (`Open`, `In Progress`, `Resolved`), view status change history, and monitor summary counts on a dashboard.

## Tech Stack
- **Backend:** Java, Spring Boot, Spring Data JDBC, REST API
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript (`index.html`, `styles.css`, `app.js`)

## Prerequisites
- Java 17+
- Maven (or Maven wrapper `./mvnw`)
- MySQL Server running locally

## Database Setup
1. Run `schema.sql` in MySQL to create the database, tables (`tickets`, `status_history`), and sample tickets.
2. Configure `src/main/resources/application.properties` with your MySQL URL, username, and password. Do not commit secrets or real passwords to Git.

## Running the Backend
Start `TicketsApplication` from Eclipse or run:
```bash
./mvnw spring-boot:run