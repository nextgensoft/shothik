// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const swaggerDocument: Record<string, any> = {
  openapi: '3.0.3',
  info: {
    title: 'Shothik — Anonymous Civic Issue Reporting API',
    description:
      'A fully anonymous civic issue reporting platform for Bangladesh. No user tracking, no IP logging, no sessions.\n\n' +
      '## Response Contract\n' +
      '**Success:** `{ "success": true, "data": { ... } }`\n\n' +
      '**Error:** `{ "success": false, "error": { "code": "...", "message": "..." } }`\n\n' +
      '## Language\n' +
      'All entities include both `nameEn` (English) and `nameBn` (Bangla) fields.',
    version: '2.0.0',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  tags: [
    { name: 'Locations', description: 'Cascading location hierarchy: Division → District → Upazila' },
    { name: 'Departments', description: 'Government departments and their complaint types' },
    { name: 'Reports', description: 'Anonymous civic issue reports' },
    { name: 'Heatmap', description: 'Geospatial aggregation for the complaint map' },
    { name: 'Directory', description: 'Government officer directory with crowdsourced edits' },
    { name: 'Health', description: 'System health check' },
  ],

  // ─── Reusable Components ───────────────────────────────────────────────────
  components: {
    schemas: {
      // ── Shared primitives ─────────────────────────────────────────────────
      UuidParam: { type: 'string', format: 'uuid', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
      ApiError: {
        type: 'object',
        required: ['success', 'error'],
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                enum: ['VALIDATION_FAILED', 'NOT_FOUND', 'BAD_REQUEST', 'INTERNAL_ERROR', 'RATE_LIMITED'],
                example: 'VALIDATION_FAILED',
              },
              message: { type: 'string', example: 'Validation failed' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string', example: 'upazilaId' },
                    message: { type: 'string', example: 'Invalid UUID' },
                  },
                },
              },
            },
          },
        },
      },

      // ── Location schemas ──────────────────────────────────────────────────
      Division: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          nameEn: { type: 'string', example: 'Dhaka' },
          nameBn: { type: 'string', example: 'ঢাকা' },
        },
      },
      District: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          nameEn: { type: 'string', example: 'Gazipur' },
          nameBn: { type: 'string', example: 'গাজীপুর' },
          division: { $ref: '#/components/schemas/Division' },
        },
      },
      Upazila: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          nameEn: { type: 'string', example: 'Tongi' },
          nameBn: { type: 'string', example: 'টঙ্গী' },
          latitude: { type: 'number', format: 'float', example: 23.8958 },
          longitude: { type: 'number', format: 'float', example: 90.3984 },
        },
      },

      // ── Department & ComplaintType schemas ────────────────────────────────
      Department: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          nameEn: { type: 'string', example: 'Police Thana' },
          nameBn: { type: 'string', example: 'পুলিশ থানা' },
          slug: { type: 'string', example: 'police-thana' },
          description: { type: 'string', nullable: true },
        },
      },
      ComplaintType: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          nameEn: { type: 'string', example: 'Bribery / Extortion' },
          nameBn: { type: 'string', example: 'ঘুষ / চাঁদাবাজি' },
          isUniversal: {
            type: 'boolean',
            description: 'If true, this type applies to all departments',
            example: false,
          },
        },
      },

      // ── Report schemas ────────────────────────────────────────────────────
      ReportStatus: {
        type: 'string',
        enum: ['PENDING', 'UNDER_INVESTIGATION', 'RESOLVED', 'REJECTED'],
      },
      Report: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          description: { type: 'string', example: 'Officer demanded bribe to file a GD report.' },
          status: { $ref: '#/components/schemas/ReportStatus' },
          upvotes: { type: 'integer', minimum: 0, example: 12 },
          downvotes: { type: 'integer', minimum: 0, example: 1 },
          createdAt: { type: 'string', format: 'date-time' },
          upazila: { $ref: '#/components/schemas/Upazila' },
          district: { $ref: '#/components/schemas/District' },
          division: { $ref: '#/components/schemas/Division' },
          department: { $ref: '#/components/schemas/Department' },
          complaintType: { $ref: '#/components/schemas/ComplaintType' },
        },
      },
      CreateReportBody: {
        type: 'object',
        required: ['upazilaId', 'departmentId', 'complaintTypeId', 'description'],
        properties: {
          upazilaId: { type: 'string', format: 'uuid', description: 'Selected upazila/thana ID from the location cascade' },
          departmentId: { type: 'string', format: 'uuid', description: 'Selected department ID' },
          complaintTypeId: { type: 'string', format: 'uuid', description: 'Must belong to the selected department OR be universal' },
          description: {
            type: 'string',
            minLength: 20,
            maxLength: 2000,
            example: 'Officer demanded bribe of five thousand taka to file the GD report at the thana.',
          },
        },
      },
      VoteBody: {
        type: 'object',
        required: ['action'],
        properties: {
          action: { type: 'string', enum: ['UPVOTE', 'DOWNVOTE'] },
        },
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          total: { type: 'integer', example: 150 },
          limit: { type: 'integer', example: 20 },
          offset: { type: 'integer', example: 0 },
          hasNext: { type: 'boolean', example: true },
        },
      },

      // ── Heatmap schemas ───────────────────────────────────────────────────
      HeatmapPoint: {
        type: 'object',
        properties: {
          upazilaId: { type: 'string', format: 'uuid' },
          nameEn: { type: 'string', example: 'Tongi' },
          nameBn: { type: 'string', example: 'টঙ্গী' },
          latitude: { type: 'number', example: 23.8958 },
          longitude: { type: 'number', example: 90.3984 },
          reportCount: { type: 'integer', example: 47 },
          topDepartment: { type: 'string', nullable: true, example: 'Police Thana' },
          topDepartmentBn: { type: 'string', nullable: true, example: 'পুলিশ থানা' },
        },
      },

      // ── Directory schemas ─────────────────────────────────────────────────
      DirectoryEntry: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          officerName: { type: 'string', example: 'Md. Rafiqul Islam' },
          title: { type: 'string', example: 'Officer-in-Charge (OC)' },
          phone: { type: 'string', nullable: true, example: '01711-000000' },
          address: { type: 'string', nullable: true },
          upazila: { $ref: '#/components/schemas/Upazila' },
          department: { $ref: '#/components/schemas/Department' },
          lastVerifiedAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      SuggestEditBody: {
        type: 'object',
        properties: {
          suggestedName: { type: 'string', nullable: true, example: 'Md. Karim Hossain' },
          suggestedTitle: { type: 'string', nullable: true },
          suggestedPhone: { type: 'string', nullable: true },
          suggestedAddress: { type: 'string', nullable: true },
          reason: { type: 'string', nullable: true, example: 'Officer transferred in July 2025.' },
        },
      },
    },

    // ── Reusable response objects ───────────────────────────────────────────
    responses: {
      BadRequest: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
      NotFound: { description: 'Resource not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
      RateLimit: { description: 'Too many requests', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
    },

    // ── Reusable query parameters ──────────────────────────────────────────
    parameters: {
      UuidQueryParam: {
        in: 'query',
        required: true,
        schema: { type: 'string', format: 'uuid' },
      },
    },
  },

  // ─── Paths ─────────────────────────────────────────────────────────────────
  paths: {
    // ── Health ──────────────────────────────────────────────────────────────
    '/health': {
      servers: [{ url: '/', description: 'Root' }],
      get: {
        tags: ['Health'],
        summary: 'Health check',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'API is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        status: { type: 'string', example: 'ok' },
                        timestamp: { type: 'string', format: 'date-time' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ── Locations ────────────────────────────────────────────────────────────
    '/locations/divisions': {
      get: {
        tags: ['Locations'],
        summary: 'Get all 8 divisions of Bangladesh',
        operationId: 'getDivisions',
        responses: {
          '200': {
            description: 'List of divisions',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Division' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/locations/districts': {
      get: {
        tags: ['Locations'],
        summary: 'Get districts for a division',
        operationId: 'getDistricts',
        parameters: [
          { name: 'divisionId', in: 'query', required: true, schema: { type: 'string', format: 'uuid' }, description: 'Division UUID' },
        ],
        responses: {
          '200': {
            description: 'Districts in the division',
            content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { type: 'array', items: { $ref: '#/components/schemas/District' } } } } } },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/locations/upazilas': {
      get: {
        tags: ['Locations'],
        summary: 'Get upazilas/thanas for a district (includes lat/lng centroids)',
        operationId: 'getUpazilas',
        parameters: [
          { name: 'districtId', in: 'query', required: true, schema: { type: 'string', format: 'uuid' }, description: 'District UUID' },
        ],
        responses: {
          '200': {
            description: 'Upazilas in the district',
            content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { type: 'array', items: { $ref: '#/components/schemas/Upazila' } } } } } },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── Departments ──────────────────────────────────────────────────────────
    '/departments': {
      get: {
        tags: ['Departments'],
        summary: 'Get all 15 government departments',
        operationId: 'getDepartments',
        responses: {
          '200': {
            description: 'All departments',
            content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { type: 'array', items: { $ref: '#/components/schemas/Department' } } } } } },
          },
        },
      },
    },
    '/departments/{id}/complaint-types': {
      get: {
        tags: ['Departments'],
        summary: 'Get complaint types for a department (dept-specific + universal types)',
        description: 'Returns complaint types specific to the chosen department merged with the 4 universal types that apply to all departments. Used to populate the final dropdown in the report form.',
        operationId: 'getComplaintTypes',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'Department UUID' },
        ],
        responses: {
          '200': {
            description: 'Complaint types',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        department: { $ref: '#/components/schemas/Department' },
                        complaintTypes: { type: 'array', items: { $ref: '#/components/schemas/ComplaintType' } },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── Reports ──────────────────────────────────────────────────────────────
    '/reports': {
      post: {
        tags: ['Reports'],
        summary: 'Submit an anonymous civic complaint',
        description: 'No authentication required. No IP, session, or user data is stored. The `complaintTypeId` must belong to the selected department OR have `isUniversal: true`.',
        operationId: 'createReport',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateReportBody' } } },
        },
        responses: {
          '201': { description: 'Report submitted', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { $ref: '#/components/schemas/Report' } } } } } },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { description: 'Invalid upazilaId, departmentId, or complaintTypeId', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
          '429': { $ref: '#/components/responses/RateLimit' },
        },
      },
      get: {
        tags: ['Reports'],
        summary: 'List reports with optional filters and pagination',
        operationId: 'listReports',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, minimum: 1, maximum: 100 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0, minimum: 0 } },
          { name: 'upazilaId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'districtId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'divisionId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'departmentId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'complaintTypeId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'status', in: 'query', schema: { $ref: '#/components/schemas/ReportStatus' } },
        ],
        responses: {
          '200': {
            description: 'Paginated list of reports',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        items: { type: 'array', items: { $ref: '#/components/schemas/Report' } },
                        meta: { $ref: '#/components/schemas/PaginationMeta' },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
        },
      },
    },
    '/reports/{id}': {
      get: {
        tags: ['Reports'],
        summary: 'Get a single report by ID',
        operationId: 'getReport',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Report found', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { $ref: '#/components/schemas/Report' } } } } } },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/reports/{id}/vote': {
      post: {
        tags: ['Reports'],
        summary: 'Atomically upvote or downvote a report',
        operationId: 'voteOnReport',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VoteBody' } } },
        },
        responses: {
          '200': { description: 'Vote recorded', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { $ref: '#/components/schemas/Report' } } } } } },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── Heatmap ───────────────────────────────────────────────────────────────
    '/heatmap': {
      get: {
        tags: ['Heatmap'],
        summary: 'Get aggregated complaint counts per upazila for the map',
        description: 'Returns one point per upazila that has at least 1 report. Each point includes lat/lng centroid, total report count, and the most frequently reported department. Consumed by the Leaflet heatmap layer on the frontend.',
        operationId: 'getHeatmap',
        parameters: [
          { name: 'departmentId', in: 'query', required: false, schema: { type: 'string', format: 'uuid' }, description: 'Filter heatmap to a single department' },
        ],
        responses: {
          '200': {
            description: 'Heatmap data',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        points: { type: 'array', items: { $ref: '#/components/schemas/HeatmapPoint' } },
                        meta: {
                          type: 'object',
                          properties: {
                            totalReports: { type: 'integer', example: 1240 },
                            activeUpazilas: { type: 'integer', example: 87 },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { description: 'Specified departmentId not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
        },
      },
    },

    // ── Directory ─────────────────────────────────────────────────────────────
    '/directory': {
      get: {
        tags: ['Directory'],
        summary: 'List government officer directory entries',
        description: 'Returns the verified officer directory. Filter by upazila and/or department to find the relevant officer for a complaint.',
        operationId: 'getDirectoryEntries',
        parameters: [
          { name: 'upazilaId', in: 'query', required: false, schema: { type: 'string', format: 'uuid' } },
          { name: 'departmentId', in: 'query', required: false, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'Directory entries',
            content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { type: 'array', items: { $ref: '#/components/schemas/DirectoryEntry' } } } } } },
          },
          '400': { $ref: '#/components/responses/BadRequest' },
        },
      },
    },
    '/directory/{id}/suggest-edit': {
      post: {
        tags: ['Directory'],
        summary: 'Suggest an update to a directory entry',
        description: 'Allows citizens to flag when an officer has been transferred or contact details are outdated. Suggestions are queued for admin review.',
        operationId: 'suggestEdit',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'DirectoryEntry UUID' },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SuggestEditBody' } } },
        },
        responses: {
          '201': { description: 'Suggestion submitted for review', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { type: 'object', properties: { id: { type: 'string', format: 'uuid' }, status: { type: 'string', example: 'PENDING' } } } } } } } },
          '400': { $ref: '#/components/responses/BadRequest' },
          '404': { $ref: '#/components/responses/NotFound' },
        },
      },
    },
  },
};
