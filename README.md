# Support Ticket Tracker

A full-stack web application to create support tickets, filter them by status/category/priority, update ticket statuses (`Open`, `In Progress`, `Resolved`), view status change history, and track ticket counts on a summary dashboard.

## Features
- **Summary Dashboard:** Displays total tickets and counts for `Open`, `In Progress`, and `Resolved` tickets calculated from stored data.
- **Ticket Creation & Viewing:** Create tickets with `subject`, `description`, `category`, `priority`, `status`, and `createdAt`, and view full ticket details.
- **Status Updates & Audit History:** Update ticket status (`Open`, `In Progress`, `Resolved`) and record every change with `previousStatus`, `newStatus`, and timestamp.
- **Filtering:** Filter tickets by `status`, `category`, and `priority`.
- **UI States & Refresh:** Shows loading, empty, success, and error states, and refreshes ticket details and dashboard counts after updates.
- **Validation & Error Handling:** Validates required fields and allowed `status`/`priority` values, returning appropriate error responses (`400` / `404` / `500`) for invalid inputs or unknown IDs.

## Tech Stack
- **Backend:** Java, Spring Boot, Spring Data JDBC, REST API
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript (`ticket-frontend/index.html`, `ticket-frontend/styles.css`, `ticket-frontend/app.js`)

## Prerequisites
- Java 17 or higher
- Maven (or Maven Wrapper `./mvnw` / `mvnw.cmd`)
- MySQL Server running locally
- A web browser (Chrome, Edge, Firefox, etc.)

## Database Setup
1. Start your MySQL server.
2. Run `schema.sql` to create the `support_tickets` database, tables (`tickets` and `status_history`), and sample tickets:
   ```bash
   mysql -u root -p < schema.sql
   ```
   *(Or open `schema.sql` in MySQL Workbench / CLI and execute it.)*
3. Configure `tickets/src/main/resources/application.properties` with your local MySQL connection details without committing real passwords or secrets to Git:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/support_tickets?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
   spring.datasource.username=${DB_USERNAME:root}
   spring.datasource.password=${DB_PASSWORD:your_mysql_password}
   ```

## Running the Application

### 1. Start the Backend
From the `tickets` directory:
```bash
cd tickets
./mvnw spring-boot:run
```
*(On Windows PowerShell/CMD, you can run `.\mvnw.cmd spring-boot:run` or run `TicketsApplication` from your IDE.)*

The backend server starts at `http://localhost:8080`.

### 2. Open the Frontend
With the backend running on `http://localhost:8080`, open `ticket-frontend/index.html` in your web browser (or serve the `ticket-frontend` folder using a local static server).

## API Endpoints

- **`GET /dashboard`**
  - Returns total ticket count and counts by status.
  - Example response:
    ```json
    {
      "total": 3,
      "open": 1,
      "inProgress": 1,
      "resolved": 1
    }
    ```

- **`GET /tickets`**
  - Returns all tickets or filtered tickets using optional query parameters: `status`, `category`, `priority`.
  - Example: `GET /tickets?status=Open&priority=High`

- **`GET /tickets/{id}`**
  - Returns details for a single ticket by ID (`404` if not found).

- **`POST /tickets`**
  - Creates a new ticket (`400` if required fields or allowed `priority`/`status` values are invalid).
  - Example request body:
    ```json
    {
      "subject": "VPN not connecting",
      "description": "Unable to connect to office VPN from home network",
      "category": "Network",
      "priority": "High"
    }
    ```

- **`PATCH /tickets/{id}/status`**
  - Updates a ticket's status to `Open`, `In Progress`, or `Resolved`, records the change in `status_history`, and returns the updated ticket (`400` for invalid status, `404` if ticket ID does not exist).
  - Example request body:
    ```json
    {
      "status": "In Progress"
    }
    ```

- **`GET /tickets/{id}/history`**
  - Returns the chronological status change history (`previousStatus`, `newStatus`, `changedAt`) for a ticket.

- **`DELETE /tickets/{id}`**
  - Deletes a ticket by ID (`404` if not found).
