export const notificationPaths = {
  "/notifications": {
    get: {
      tags: ["Notifications"],
      summary: "Lista as notificações do usuário autenticado",
      description: "Retorna apenas as notificações do usuário do token, mais recentes primeiro.",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 10 } },
        {
          name: "unread",
          in: "query",
          schema: { type: "boolean" },
          description: "Quando `true`, retorna apenas as não lidas",
        },
      ],
      responses: {
        200: {
          description: "Lista paginada de notificações",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PaginatedResponse" },
            },
          },
        },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
    post: {
      tags: ["Notifications"],
      summary: "Cria notificação",
      description: "Requer autenticação via JWT e role mínima MEDIATOR.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateNotificationRequest" },
          },
        },
      },
      responses: {
        201: {
          description: "Notificação criada",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Notification" },
            },
          },
        },
      },
    },
  },
  "/notifications/unread-count": {
    get: {
      tags: ["Notifications"],
      summary: "Conta notificações não lidas do usuário autenticado",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Quantidade de notificações não lidas",
          content: {
            "application/json": {
              schema: { type: "object", properties: { count: { type: "integer", example: 3 } } },
            },
          },
        },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/notifications/read-all": {
    patch: {
      tags: ["Notifications"],
      summary: "Marca todas as notificações do usuário como lidas",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Quantidade de notificações atualizadas",
          content: {
            "application/json": {
              schema: { type: "object", properties: { updated: { type: "integer", example: 3 } } },
            },
          },
        },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/notifications/{id}/read": {
    patch: {
      tags: ["Notifications"],
      summary: "Marca uma notificação como lida",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: {
          description: "Notificação marcada como lida",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Notification" } } },
        },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        404: {
          description: "Notificação não encontrada ou pertence a outro usuário",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/notifications/{id}": {
    put: {
      tags: ["Notifications"],
      summary: "Atualiza notificação",
      description: "Requer autenticação via JWT e role mínima MEDIATOR.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string", format: "uuid" },
          description: "ID da notificação a ser atualizada",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateNotificationRequest" },
          },
        },
      },
      responses: {
        200: {
          description: "Notificação atualizada",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Notification" },
            },
          },
        },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        403: {
          description: "Sem role mínima MEDIATOR",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        404: {
          description: "Notificação não encontrada",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        500: {
          description: "Erro interno",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
    delete: {
      tags: ["Notifications"],
      summary: "Remove notificação",
      description: "Requer autenticação via JWT e role mínima MEDIATOR.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string", format: "uuid" },
          description: "ID da notificação a ser removida",
        },
      ],
      responses: {
        204: { description: "Notificação removida com sucesso" },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        403: {
          description: "Sem role mínima MEDIATOR",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        404: {
          description: "Notificação não encontrada",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        500: {
          description: "Erro interno",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
} as const;
