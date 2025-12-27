const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Titik Sewa Backend API',
      version: '1.0.0',
      description: 'Backend API untuk aplikasi GIS Pemetaan Kontrakan Kosong',
      contact: {
        name: 'Titik Sewa Team',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token from login endpoint',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
            },
            name: {
              type: 'string',
              example: 'John Doe',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Kontrakan: {
          type: 'object',
          required: ['nama', 'alamat', 'harga', 'status', 'whatsapp'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            user_id: {
              type: 'string',
              format: 'uuid',
            },
            nama: {
              type: 'string',
              example: 'Kost Putri Melati',
              description: 'Nama kontrakan',
            },
            alamat: {
              type: 'string',
              example: 'Jl. MH Thamrin No. 1, Jakarta Pusat, DKI Jakarta',
              description: 'Alamat lengkap kontrakan',
            },
            harga: {
              type: 'integer',
              example: 1500000,
              description: 'Harga sewa per bulan (Rupiah)',
            },
            status: {
              type: 'string',
              enum: ['tersedia', 'tidak_tersedia'],
              example: 'tersedia',
            },
            whatsapp: {
              type: 'string',
              example: '081234567890',
              description: 'Nomor WhatsApp pemilik',
            },
            latitude: {
              type: 'number',
              format: 'double',
              example: -6.1934,
              description: 'Koordinat latitude (auto-generated)',
            },
            longitude: {
              type: 'number',
              format: 'double',
              example: 106.8223,
              description: 'Koordinat longitude (auto-generated)',
            },
            photos: {
              type: 'array',
              items: {
                type: 'string',
                format: 'uri',
              },
              example: [
                'https://xxx.supabase.co/storage/v1/object/public/kontrakan-photos/user123/kontrakan456/photo1.jpg',
              ],
              description: 'Array of image URLs (max 3)',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'name'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
            },
            password: {
              type: 'string',
              minLength: 6,
              example: 'password123',
            },
            name: {
              type: 'string',
              example: 'John Doe',
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
            },
            password: {
              type: 'string',
              example: 'password123',
            },
          },
        },
        LoginResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Login successful',
            },
            access_token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            refresh_token: {
              type: 'string',
            },
            user: {
              $ref: '#/components/schemas/User',
            },
          },
        },
        CreateKontrakanRequest: {
          type: 'object',
          required: ['nama', 'alamat', 'harga', 'status', 'whatsapp'],
          properties: {
            nama: {
              type: 'string',
              example: 'Kost Putri Melati',
            },
            alamat: {
              type: 'string',
              minLength: 10,
              example: 'Jl. MH Thamrin No. 1, Jakarta Pusat, DKI Jakarta',
            },
            harga: {
              type: 'integer',
              minimum: 1,
              example: 1500000,
            },
            status: {
              type: 'string',
              enum: ['tersedia', 'tidak_tersedia'],
              example: 'tersedia',
            },
            whatsapp: {
              type: 'string',
              pattern: '^(08|628)\\d{8,11}$',
              example: '081234567890',
            },
            images: {
              type: 'array',
              items: {
                type: 'string',
                format: 'binary',
              },
              description: 'Upload max 3 images (JPG, PNG, WebP, max 5MB each)',
              maxItems: 3,
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
            },
            message: {
              type: 'string',
            },
            errors: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints',
      },
      {
        name: 'Kontrakan',
        description: 'Kontrakan CRUD operations',
      },
      {
        name: 'Health',
        description: 'Health check endpoint',
      },
    ],
  },
  apis: ['./docs/swagger/*.swagger.js', './index.js'],
};

const specs = swaggerJsdoc(options);

module.exports = specs;
