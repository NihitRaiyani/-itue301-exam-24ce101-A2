const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'MediSlot Clinic Appointment Booking API',
    version: '1.0.0',
    description:
      'REST API documentation for MediSlot (ITUE301 Set B): JWT authentication, Doctor listing with node-cache (60s TTL), Appointment booking with UTC slot protection, cancellation, and doctor status transitions.',
  },
  servers: [
    {
      url: 'http://localhost:5001',
      description: 'Local Development Server (macOS AirPlay-safe port)',
    },
    {
      url: 'http://localhost:5000',
      description: 'Default Port 5000',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/api/v1/health': {
      get: {
        tags: ['System'],
        summary: 'API & MongoDB health check',
        responses: {
          200: { description: 'Server and database connection status' },
        },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a patient account (always assigns role: patient)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'phone', 'password'],
                properties: {
                  name: { type: 'string', example: 'Nihit Raiyani' },
                  email: { type: 'string', example: 'nihit@example.com' },
                  phone: { type: 'string', example: '9876543210' },
                  password: { type: 'string', example: 'Password@123' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Registered successfully with 1h JWT' },
          400: { description: 'Validation error' },
          409: { description: 'Duplicate email' },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login as patient or doctor and receive 1h JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'aarav.mehta@medislot.in' },
                  password: { type: 'string', example: 'Doctor@123' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Authenticated with JWT token' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Authenticated user object' },
          401: { description: 'Missing, invalid, or expired token' },
        },
      },
    },
    '/api/v1/doctors': {
      get: {
        tags: ['Doctors'],
        summary: 'List all doctors (cached 60s via node-cache; sets X-Cache: MISS/HIT)',
        responses: {
          200: { description: 'Doctors list with X-Cache header' },
        },
      },
    },
    '/api/v1/doctors/{id}': {
      patch: {
        tags: ['Doctors'],
        summary: 'Update doctor availability or profile (doctor/admin only; invalidates doctors:all cache)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  isAvailable: { type: 'boolean', example: true },
                  consultationFee: { type: 'number', example: 500 },
                  specialization: { type: 'string', example: 'General Medicine' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Doctor updated & cache invalidated' },
          403: { description: 'Forbidden for patient role' },
          404: { description: 'Doctor not found' },
        },
      },
    },
    '/api/v1/appointments/slots': {
      get: {
        tags: ['Appointments'],
        summary: 'Get already-booked time slots for a doctor and date',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'doctorId', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'date', in: 'query', required: true, schema: { type: 'string', example: '2026-12-20' } },
        ],
        responses: {
          200: { description: 'Booked slots array' },
        },
      },
    },
    '/api/v1/appointments': {
      post: {
        tags: ['Appointments'],
        summary: 'Book an appointment (patient only; server calculates fee & emits async reminder)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['doctorId', 'date', 'timeSlot', 'visitType'],
                properties: {
                  doctorId: { type: 'string' },
                  date: { type: 'string', example: '2026-12-20' },
                  timeSlot: {
                    type: 'string',
                    enum: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'],
                  },
                  visitType: { type: 'string', enum: ['in-person', 'video'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Appointment booked' },
          400: { description: 'Validation error or doctor unavailable' },
          409: { description: 'Slot already booked' },
        },
      },
    },
    '/api/v1/appointments/my': {
      get: {
        tags: ['Appointments'],
        summary: 'Get logged-in patient appointments sorted newest first',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'List of patient appointments' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/v1/appointments/doctor': {
      get: {
        tags: ['Appointments'],
        summary: 'Get appointments for logged-in doctor (doctor/admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Doctor queue appointments' },
          403: { description: 'Forbidden for patient role' },
        },
      },
    },
    '/api/v1/appointments/{id}/cancel': {
      patch: {
        tags: ['Appointments'],
        summary: 'Cancel own booked appointment (patient owner only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Appointment cancelled & slot freed' },
          400: { description: 'Only booked appointments can be cancelled' },
          403: { description: 'Cannot cancel another patient appointment' },
          404: { description: 'Appointment not found' },
        },
      },
    },
    '/api/v1/appointments/{id}/status': {
      patch: {
        tags: ['Appointments'],
        summary: 'Advance appointment status forward-only (doctor/admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: {
                    type: 'string',
                    enum: ['checked-in', 'in-consultation', 'completed'],
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Status updated' },
          400: { description: 'Invalid backward or skipped status transition' },
          403: { description: 'Forbidden' },
        },
      },
    },
  },
};

export default swaggerDocument;
