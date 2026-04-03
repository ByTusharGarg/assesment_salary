# Employee Salary Assessment API

A Node.js and Express REST API utilizing SQLite to manage user records, perform salary deduction calculations, and fetch aggregate salary statistics.

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(If you are already in the project directory, this step might already be done).*

2. **Run tests:**
   ```bash
   node test.js
   ```
   *(A native Node.js test runner verifies all the endpoints and logic).*

3. **Start the server:**
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3000` and automatically seed a `database.sqlite` file with initial dummy data.

## API Endpoints

### 1. Core Endpoints
- **GET** `/`
  - Returns a welcome message validating the connection.

### 2. Salary Calculation & Statistics
- **GET** `/api/salary/:id`
  - Calculates and returns the gross salary, country-based income deduction (12% for USA, 10% for India, 0% for others), and net salary for the selected user.

- **GET** `/api/salary-stats/:country`
  - Returns the `min`, `max`, and `avg` salary for all employees situated in the requested country.

- **GET** `/api/salary/job/:jobtitle`
  - Returns the `avg` salary for all employees holding the requested job title.

### 3. Standards User CRUD
- **POST** `/api/users`
  - Create a new user record in the database.
  - Body parameter example: `{ "name": "Jane", "email": "j@test.com", "jobname": "Dev", "country": "India", "salary": 90000 }`

- **GET** `/api/users`
  - Returns a list of all currently seeded user records.

- **GET** `/api/users/:id`
  - Retrieve details of a specific user by their ID.

- **PUT** `/api/users/:id`
  - Update an existing user's information.

- **DELETE** `/api/users/:id`
  - Remove a user from the database permanently.
