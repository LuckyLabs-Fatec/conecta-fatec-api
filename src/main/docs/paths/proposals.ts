export const proposalPaths = {
  "/proposals": {
    get: {
      tags: ["Proposals"],
      summary: "Lista todas as propostas",
      description: "Requer autenticação via JWT e role mínima STUDENT.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "page",
          in: "query",
          required: false,
          schema: {
            type: "integer",
            minimum: 1,
            example: 1,
          },
        },
        {
          name: "limit",
          in: "query",
          required: false,
          schema: {
            type: "integer",
            minimum: 1,
            maximum: 100,
            example: 10,
          },
        },
      ],
      responses: {
        200: {
          description: "Lista de propostas",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ProposalListResponse",
              },
            },
          },
        },
        400: {
          description: "Parâmetros de paginação inválidos",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        401: {
          description: "Usuário não autenticado ou token inválido",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        403: {
          description: "Usuário autenticado sem role mínima STUDENT",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        500: {
          description: "Erro interno",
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
      tags: ["Proposals"],
      summary: "Cria uma nova proposta",
      description: "Requer autenticação via JWT, sem role mínima.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/CreateProposalRequest",
            },
          },
        },
      },
      responses: {
        201: {
          description: "Proposta criada com sucesso",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateProposalResponse",
              },
            },
          },
        },
        400: {
          description: "Payload inválido",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        401: {
          description: "Usuário não autenticado ou token inválido",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        500: {
          description: "Erro interno",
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
  "/proposals/mine": {
    get: {
      tags: ["Proposals"],
      summary: "Lista as propostas do usuário autenticado",
      description: "Requer autenticação via JWT, sem role mínima.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "page",
          in: "query",
          required: false,
          schema: {
            type: "integer",
            minimum: 1,
            example: 1,
          },
        },
        {
          name: "limit",
          in: "query",
          required: false,
          schema: {
            type: "integer",
            minimum: 1,
            maximum: 100,
            example: 10,
          },
        },
      ],
      responses: {
        200: {
          description: "Lista de propostas do usuário autenticado",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ProposalListResponse",
              },
            },
          },
        },
        400: {
          description: "Parâmetros de paginação inválidos",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        401: {
          description: "Usuário não autenticado ou token inválido",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        500: {
          description: "Erro interno",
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
  "/proposals/{id}": {
    put: {
      tags: ["Proposals"],
      summary: "Atualiza uma proposta existente",
      description: "Requer autenticação via JWT. Alterar `status` exige role MEDIATOR ou ADMIN (403 caso contrário). Mudanças de status e `mediatorNotes` geram notificação para o autor.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            format: "uuid",
          },
          description: "ID da proposta a ser atualizada",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/UpdateProposalRequest",
            },
          },
        },
      },
      responses: {
        200: {
          description: "Proposta atualizada com sucesso",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateProposalResponse",
              },
            },
          },
        },
        400: {
          description: "Payload inválido ou ID de proposta ausente",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        401: {
          description: "Usuário não autenticado ou token inválido",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        404: {
          description: "Proposta não encontrada",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
        500: {
          description: "Erro interno",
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
      tags: ["Proposals"],
      summary: "Remove uma proposta",
      description: "Requer autenticação via JWT, sem role mínima.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string", format: "uuid" },
          description: "ID da proposta a ser removida",
        },
      ],
      responses: {
        204: { description: "Proposta removida com sucesso" },
        401: {
          description: "Usuário não autenticado ou token inválido",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        404: {
          description: "Proposta não encontrada",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        500: {
          description: "Erro interno",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
      },
    },
  },
  "/proposals/{id}/files": {
    post: {
      tags: ["Proposals"],
      summary: "Anexa arquivos à proposta",
      description:
        "Requer autenticação via JWT. Apenas o autor da proposta (ou admin) pode anexar. Até 5 arquivos por proposta, 10 MB cada; formatos JPG, PNG, WEBP, PDF e DOCX.",
      security: [{ bearerAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              properties: { files: { type: "array", items: { type: "string", format: "binary" } } },
              required: ["files"],
            },
          },
        },
      },
      responses: {
        201: {
          description: "Arquivos anexados",
          content: { "application/json": { schema: { type: "object", properties: { files: { type: "array", items: { type: "object", properties: { id: { type: "string", format: "uuid" }, fileName: { type: "string" }, mimeType: { type: "string" }, size: { type: "integer" }, createdAt: { type: "string", format: "date-time" } } } } } } } },
        },
        400: { description: "Arquivos inválidos ou acima do limite", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        403: { description: "Usuário não é o autor da proposta", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        404: { description: "Proposta não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        413: { description: "Arquivo acima do tamanho máximo", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
      },
    },
    get: {
      tags: ["Proposals"],
      summary: "Lista anexos da proposta",
      description: "Requer autenticação via JWT. Disponível para o autor e para STUDENT, MEDIATOR e ADMIN.",
      security: [{ bearerAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
      responses: {
        200: {
          description: "Metadados dos anexos (sem o conteúdo)",
          content: { "application/json": { schema: { type: "object", properties: { files: { type: "array", items: { type: "object", properties: { id: { type: "string", format: "uuid" }, fileName: { type: "string" }, mimeType: { type: "string" }, size: { type: "integer" }, createdAt: { type: "string", format: "date-time" } } } } } } } },
        },
        404: { description: "Proposta não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
      },
    },
  },
  "/proposals/{id}/files/{fileId}": {
    get: {
      tags: ["Proposals"],
      summary: "Baixa anexo da proposta",
      description: "Requer autenticação via JWT. Disponível para o autor e para STUDENT, MEDIATOR e ADMIN.",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "fileId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Conteúdo binário do arquivo" },
        404: { description: "Arquivo não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
      },
    },
  },
} as const;
