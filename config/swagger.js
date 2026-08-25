const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "EventPulse API",
      version: "1.0.0",
      description:
        "Backend API for EventPulse event management platform.",
    },

    servers: [
      {
        url: "https://eventpulse-api-virid.vercel.app",
        description: "Production server",
      },
      {
        url: "http://localhost:4000",
        description: "Local development server",
      },
    ],

    tags: [
      {
        name: "Auth",
        description: "Authentication and authorization endpoints",
      },
      {
        name: "Events",
        description: "Event management endpoints",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },

      schemas: {
        RegisterRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: {
              type: "string",
              example: "Haya Hamada",
            },
            email: {
              type: "string",
              format: "email",
              example: "haya@example.com",
            },
            password: {
              type: "string",
              format: "password",
              minLength: 6,
              example: "password123",
            },
          },
        },

        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "haya@example.com",
            },
            password: {
              type: "string",
              format: "password",
              example: "password123",
            },
          },
        },

        EventRequest: {
          type: "object",
          required: [
            "title",
            "description",
            "category",
            "date",
            "city",
            "venue",
            "capacity",
          ],
          properties: {
            title: {
              type: "string",
              example: "Tech Conference 2026",
            },
            description: {
              type: "string",
              example: "A technology conference for developers.",
            },
            category: {
              type: "string",
              example: "665f1a2b3c4d5e6f78901234",
            },
            date: {
              type: "string",
              format: "date-time",
              example: "2026-09-15T10:00:00.000Z",
            },
            city: {
              type: "string",
              example: "Cairo",
            },
            venue: {
              type: "string",
              example: "Cairo Convention Center",
            },
            capacity: {
              type: "number",
              minimum: 1,
              example: 100,
            },
          },
        },

        EventUpdateRequest: {
          type: "object",
          properties: {
            title: {
              type: "string",
              example: "Updated Tech Conference",
            },
            description: {
              type: "string",
              example: "Updated event description.",
            },
            category: {
              type: "string",
              example: "665f1a2b3c4d5e6f78901234",
            },
            date: {
              type: "string",
              format: "date-time",
              example: "2026-09-20T10:00:00.000Z",
            },
            city: {
              type: "string",
              example: "Alexandria",
            },
            venue: {
              type: "string",
              example: "Alexandria Conference Hall",
            },
            capacity: {
              type: "number",
              minimum: 1,
              example: 150,
            },
          },
        },

        ErrorResponse: {
          type: "object",
          properties: {
            status: {
              type: "string",
              example: "fail",
            },
            message: {
              type: "string",
              example: "Something went wrong",
            },
          },
        },

        AuthResponse: {
          type: "object",
          properties: {
            status: {
              type: "string",
              example: "success",
            },
            token: {
              type: "string",
              example:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            data: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  example: "665f1a2b3c4d5e6f78901234",
                },
                name: {
                  type: "string",
                  example: "Haya Hamada",
                },
                email: {
                  type: "string",
                  example: "haya@example.com",
                },
                role: {
                  type: "string",
                  example: "attendee",
                  enum: ["attendee", "admin"],
                },
              },
            },
          },
        },
      },
    },

    paths: {
      // =========================
      // AUTH
      // =========================

      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          description:
            "Creates a new attendee account and returns a JWT token.",

          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/RegisterRequest",
                },
              },
            },
          },

          responses: {
            201: {
              description: "User registered successfully",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/AuthResponse",
                  },
                },
              },
            },

            400: {
              description: "Validation error",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            409: {
              description: "Email is already registered",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },
      },

      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login user",
          description:
            "Authenticates a user and returns a JWT token.",

          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/LoginRequest",
                },
              },
            },
          },

          responses: {
            200: {
              description: "Login successful",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/AuthResponse",
                  },
                },
              },
            },

            400: {
              description: "Validation error",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            401: {
              description: "Invalid email or password",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },
      },

      "/api/auth/profile": {
        get: {
          tags: ["Auth"],
          summary: "Get authenticated user profile",
          description:
            "Returns the information contained in the authenticated user's JWT.",

          security: [
            {
              bearerAuth: [],
            },
          ],

          responses: {
            200: {
              description: "Authentication successful",
            },

            401: {
              description: "Authentication required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },
      },

      "/api/auth/admin-test": {
        get: {
          tags: ["Auth"],
          summary: "Test admin authorization",
          description:
            "Accessible only to authenticated users with the admin role.",

          security: [
            {
              bearerAuth: [],
            },
          ],

          responses: {
            200: {
              description: "Admin authorization successful",
            },

            401: {
              description: "Authentication required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            403: {
              description: "Admin role required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },
      },

      // =========================
      // EVENTS
      // =========================

      "/api/events": {
        get: {
          tags: ["Events"],
          summary: "Get all events",
          description:
            "Returns a paginated list of events with filtering, searching, and sorting.",

          parameters: [
            {
              name: "category",
              in: "query",
              required: false,
              description: "Filter events by category ID",
              schema: {
                type: "string",
              },
            },

            {
              name: "city",
              in: "query",
              required: false,
              description: "Filter events by city",
              schema: {
                type: "string",
              },
            },

            {
              name: "startDate",
              in: "query",
              required: false,
              description: "Return events starting from this date",
              schema: {
                type: "string",
                format: "date",
              },
            },

            {
              name: "endDate",
              in: "query",
              required: false,
              description: "Return events until this date",
              schema: {
                type: "string",
                format: "date",
              },
            },

            {
              name: "page",
              in: "query",
              required: false,
              description: "Page number",
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
            },

            {
              name: "limit",
              in: "query",
              required: false,
              description: "Number of events per page",
              schema: {
                type: "integer",
                minimum: 1,
                default: 10,
              },
            },

            {
              name: "sortBy",
              in: "query",
              required: false,
              description: "Field used for sorting",
              schema: {
                type: "string",
                enum: ["date", "registrations"],
                default: "date",
              },
            },

            {
              name: "order",
              in: "query",
              required: false,
              description: "Sort direction",
              schema: {
                type: "string",
                enum: ["asc", "desc"],
                default: "asc",
              },
            },

            {
              name: "search",
              in: "query",
              required: false,
              description:
                "Search events by title or description",
              schema: {
                type: "string",
              },
            },
          ],

          responses: {
            200: {
              description: "Events retrieved successfully",
            },

            400: {
              description: "Invalid query parameter",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            500: {
              description: "Failed to fetch events",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },

        post: {
          tags: ["Events"],
          summary: "Create a new event",
          description:
            "Creates a new event. Admin authentication is required.",

          security: [
            {
              bearerAuth: [],
            },
          ],

          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/EventRequest",
                },
              },
            },
          },

          responses: {
            201: {
              description: "Event created successfully",
            },

            400: {
              description: "Invalid event data",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            401: {
              description: "Authentication required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            403: {
              description: "Admin role required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            404: {
              description: "Category not found",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },
      },

      "/api/events/{id}": {
        get: {
          tags: ["Events"],
          summary: "Get event by ID",

          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "MongoDB event ID",
              schema: {
                type: "string",
              },
            },
          ],

          responses: {
            200: {
              description: "Event retrieved successfully",
            },

            400: {
              description: "Invalid event ID",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            404: {
              description: "Event not found",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            500: {
              description: "Failed to fetch event",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },

        patch: {
          tags: ["Events"],
          summary: "Update an event",
          description:
            "Updates an existing event. Admin authentication is required.",

          security: [
            {
              bearerAuth: [],
            },
          ],

          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "MongoDB event ID",
              schema: {
                type: "string",
              },
            },
          ],

          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/EventUpdateRequest",
                },
              },
            },
          },

          responses: {
            200: {
              description: "Event updated successfully",
            },

            400: {
              description: "Invalid event data or event ID",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            401: {
              description: "Authentication required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            403: {
              description: "Admin role required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            404: {
              description: "Event or category not found",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },

        delete: {
          tags: ["Events"],
          summary: "Delete an event",
          description:
            "Deletes an existing event. Admin authentication is required.",

          security: [
            {
              bearerAuth: [],
            },
          ],

          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "MongoDB event ID",
              schema: {
                type: "string",
              },
            },
          ],

          responses: {
            200: {
              description: "Event deleted successfully",
            },

            400: {
              description: "Invalid event ID",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            401: {
              description: "Authentication required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            403: {
              description: "Admin role required",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            404: {
              description: "Event not found",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },

            500: {
              description: "Failed to delete event",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ErrorResponse",
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  apis: [],
};

module.exports = swaggerJsdoc(options);