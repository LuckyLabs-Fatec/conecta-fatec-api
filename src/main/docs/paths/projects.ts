export const projectPaths = {
  "/projects": {
    get: {
      tags: ["Projects"],
      summary: "Lista projetos",
      description: "Requer autenticação via JWT e role mínima STUDENT.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Lista de projetos",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PaginatedResponse" },
            },
          },
        },
      },
    },
    post: {
      tags: ["Projects"],
      summary: "Cria projeto",
      description: "Requer autenticação via JWT e role mínima MEDIATOR.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateProjectRequest" },
          },
        },
      },
      responses: {
        201: {
          description: "Projeto criado",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Project" },
            },
          },
        },
      },
    },
  },
  "/projects/{id}": {
    put: {
      tags: ["Projects"],
      summary: "Atualiza projeto",
      description: "Requer autenticação via JWT e role mínima MEDIATOR.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string", format: "uuid" },
          description: "ID do projeto a ser atualizado",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateProjectRequest" },
          },
        },
      },
      responses: {
        200: {
          description: "Projeto atualizado",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Project" },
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
          description: "Projeto não encontrado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        500: {
          description: "Erro interno",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
    delete: {
      tags: ["Projects"],
      summary: "Remove projeto",
      description: "Requer autenticação via JWT e role mínima MEDIATOR.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string", format: "uuid" },
          description: "ID do projeto a ser removido",
        },
      ],
      responses: {
        204: { description: "Projeto removido com sucesso" },
        401: {
          description: "Não autenticado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        403: {
          description: "Sem role mínima MEDIATOR",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        404: {
          description: "Projeto não encontrado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        500: {
          description: "Erro interno",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/projects/{id}/complete": {
    post: {
      tags: ["Projects"],
      summary: "Conclui projeto",
      description:
        "Requer autenticação via JWT e role mínima STUDENT. Alunos só podem concluir projetos em que estão alocados; mediadores e admins podem concluir qualquer projeto. Exige resumo e detalhes técnicos e aceita até 3 fotos e 1 relatório.",
      security: [{ bearerAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: { $ref: "#/components/schemas/CompleteProjectRequest" },
          },
        },
      },
      responses: {
        200: {
          description: "Projeto concluído",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Project" } } },
        },
        400: {
          description: "Campos obrigatórios ausentes ou arquivos inválidos",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        403: {
          description: "Usuário não pode concluir este projeto",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        404: {
          description: "Projeto não encontrado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        409: {
          description: "Projeto já concluído",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
        413: {
          description: "Arquivo acima do tamanho máximo",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/projects/{id}/files/{fileId}": {
    get: {
      tags: ["Projects"],
      summary: "Baixa arquivo de conclusão do projeto",
      description: "Requer autenticação via JWT e role mínima STUDENT.",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "fileId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Conteúdo binário do arquivo" },
        404: {
          description: "Arquivo não encontrado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
  "/projects/showcase": {
    get: {
      tags: ["Projects"],
      summary: "Vitrine pública da comunidade",
      description: "Rota pública. Lista apenas projetos concluídos cujos autores autorizaram a publicação.",
      parameters: [
        { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
      ],
      responses: {
        200: {
          description: "Projetos publicados",
          content: {
            "application/json": {
              schema: {
                allOf: [
                  { $ref: "#/components/schemas/PaginatedResponse" },
                  {
                    type: "object",
                    properties: { items: { type: "array", items: { $ref: "#/components/schemas/ShowcaseProject" } } },
                  },
                ],
              },
            },
          },
        },
      },
    },
  },
  "/projects/showcase/{id}/files/{fileId}": {
    get: {
      tags: ["Projects"],
      summary: "Baixa arquivo de projeto publicado",
      description: "Rota pública. Só retorna arquivos de projetos publicados na vitrine.",
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "fileId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        200: { description: "Conteúdo binário do arquivo" },
        404: {
          description: "Arquivo não encontrado ou projeto não publicado",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
        },
      },
    },
  },
} as const;
