/**
 * @swagger
 * tags:
 *   name: Kontrakan
 *   description: Kontrakan CRUD operations
 */

/**
 * @swagger
 * /api/kontrakan:
 *   get:
 *     summary: Get all kontrakan (Public)
 *     tags: [Kontrakan]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [tersedia, tidak_tersedia]
 *         description: Filter by status
 *       - in: query
 *         name: harga_min
 *         schema:
 *           type: integer
 *         description: Minimum price filter
 *       - in: query
 *         name: harga_max
 *         schema:
 *           type: integer
 *         description: Maximum price filter
 *     responses:
 *       200:
 *         description: List of kontrakan retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Kontrakan'
 */

/**
 * @swagger
 * /api/kontrakan/{id}:
 *   get:
 *     summary: Get kontrakan by ID (Public)
 *     tags: [Kontrakan]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Kontrakan ID
 *     responses:
 *       200:
 *         description: Kontrakan retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Kontrakan'
 *       404:
 *         description: Kontrakan not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/kontrakan:
 *   post:
 *     summary: Create new kontrakan (Protected - Authentication required)
 *     tags: [Kontrakan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - nama
 *               - alamat
 *               - harga
 *               - status
 *               - whatsapp
 *             properties:
 *               nama:
 *                 type: string
 *                 example: Kost Putri Melati
 *               alamat:
 *                 type: string
 *                 minLength: 10
 *                 example: Jl. MH Thamrin No. 1, Jakarta Pusat, DKI Jakarta
 *               harga:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1500000
 *               status:
 *                 type: string
 *                 enum: [tersedia, tidak_tersedia]
 *                 example: tersedia
 *               whatsapp:
 *                 type: string
 *                 pattern: '^(08|628)\d{8,11}$'
 *                 example: "081234567890"
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Upload max 3 images (JPG, PNG, WebP, max 5MB each)
 *                 maxItems: 3
 *     responses:
 *       201:
 *         description: Kontrakan created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Kontrakan'
 *       400:
 *         description: Validation error or geocoding failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/kontrakan/{id}:
 *   put:
 *     summary: Update kontrakan (Protected - Owner only)
 *     tags: [Kontrakan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Kontrakan ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               nama:
 *                 type: string
 *               alamat:
 *                 type: string
 *               harga:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [tersedia, tidak_tersedia]
 *               whatsapp:
 *                 type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Replace existing images (max 3)
 *     responses:
 *       200:
 *         description: Kontrakan updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Kontrakan'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 *       404:
 *         description: Kontrakan not found
 */

/**
 * @swagger
 * /api/kontrakan/{id}:
 *   delete:
 *     summary: Delete kontrakan (Protected - Owner only)
 *     tags: [Kontrakan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Kontrakan ID
 *     responses:
 *       200:
 *         description: Kontrakan deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Kontrakan deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 *       404:
 *         description: Kontrakan not found
 */
