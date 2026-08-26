# EventPulse API

EventPulse is a backend REST API for an event management platform. It provides authentication, role-based authorization, event management, event registration, capacity management, announcements, real-time communication using Socket.io, validation, testing, Swagger documentation, and Vercel deployment.

## Live Deployment

https://eventpulse-api-virid.vercel.app/

## API Documentation

https://eventpulse-api-virid.vercel.app/api-docs

## Health Check

https://eventpulse-api-virid.vercel.app/health

## Tech Stack

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose
* JWT Authentication
* bcryptjs
* express-validator
* Socket.io
* Swagger / OpenAPI
* Jest
* Supertest
* Vercel

## Features

* User registration and login
* Password hashing using bcrypt
* JWT authentication
* Role-based authorization (Admin / Attendee)
* Admin event CRUD operations
* Event search
* Event filtering by category, city, and date range
* Pagination and sorting
* Event registration and cancellation
* Registration capacity management
* Duplicate registration prevention
* Event announcements
* Socket.io real-time communication
* Announcement history
* Centralized error handling
* Input validation
* Unit and integration testing
* Swagger API documentation
* MongoDB Atlas database
* Vercel deployment

## Project Structure

```text
EventPulse/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── seed/
├── tests/
│   ├── integration/
│   └── unit/
├── utils/
├── .env.example
├── .gitignore
├── app.js
├── createAdmin.js
├── jest.config.js
├── package.json
├── socket-test.html
└── vercel.json
```

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/HayaHamada51/EventPulse.git
cd EventPulse
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root based on `.env.example`.

Example:

```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Do not commit the `.env` file to GitHub.

### 4. Run the application

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The API will run locally on:

```text
http://localhost:4000
```

## Database Seeding

To populate the database with sample categories, events, and an admin user:

```bash
npm run seed
```

## Authentication

### Register

```text
POST /api/auth/register
```

### Login

```text
POST /api/auth/login
```

Login returns a JWT token containing the authenticated user's ID and role.

Protected endpoints require:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Events API

### Create Event

```text
POST /api/events
```

Admin authentication required.

### Get Events

```text
GET /api/events
```

Supports:

```text
?page=1&limit=10
```

Filtering:

```text
?category=<CATEGORY_ID>
?city=Cairo
?startDate=2026-01-01&endDate=2026-12-31
```

Search:

```text
?search=music
```

Sorting:

```text
?sortBy=date&order=asc
```

or:

```text
?sortBy=registrations&order=desc
```

### Get Event by ID

```text
GET /api/events/:id
```

### Update Event

```text
PATCH /api/events/:id
```

Admin authentication required.

### Delete Event

```text
DELETE /api/events/:id
```

Admin authentication required.

## Registration API

### Register for an Event

```text
POST /api/registrations
```

Requires an authenticated attendee.

### Get My Registrations

```text
GET /api/registrations/my
```

### Cancel Registration

```text
DELETE /api/registrations/:id
```

Users can cancel only their own registrations.

The API prevents duplicate registrations and rejects registrations when the event capacity has been reached.

## Categories API

Category endpoints are available under:

```text
/api/categories
```

Categories are referenced from events using MongoDB ObjectId references and populated when events are retrieved.

## Announcements and Socket.io

Event attendees can join the room of an event they are registered for.

Admins can send announcements to a specific event room.

Announcements are stored in MongoDB using the Message model and can be retrieved as history for the event.

Socket.io is configured for real-time event communication.

## Validation

POST and PATCH endpoints use `express-validator`.

Invalid input returns HTTP `422` with validation error details.

## Error Handling

The project uses:

* `AppError`
* `asyncHandler`
* Central error middleware

Errors are returned using a consistent API response format.

## Testing

Run all tests with:

```bash
npm test
```

The test suite includes:

* AppError unit tests
* asyncHandler unit tests
* Events API integration tests
* Authentication and authorization scenarios
* Validation scenarios
* Event CRUD scenarios

## Swagger

Interactive API documentation is available at:

https://eventpulse-api-virid.vercel.app/api-docs

## Deployment

The API is deployed using Vercel and uses MongoDB Atlas as the cloud database.

Live API:

https://eventpulse-api-virid.vercel.app/

Health check:

https://eventpulse-api-virid.vercel.app/health

## Security

Environment secrets are stored using environment variables and should not be committed to the repository.

The `.env` file is ignored by Git.

## Author

Haya Hamada

ID:30901051501383

GitHub:

https://github.com/HayaHamada51/EventPulse
