import { swaggerPaths } from "./paths";

const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "Conecta Fatec API",
    version: "1.0.0",
    description: "Documentação das rotas de autenticação da Conecta Fatec API.",
  },
  tags: [
    { name: "Auth", description: "Autenticação e cadastro de usuários" },
    { name: "Health", description: "Verificação de disponibilidade da API" },
    { name: "Proposals", description: "Gerenciamento de propostas" },
    { name: "Courses", description: "Gerenciamento de cursos" },
    { name: "Projects", description: "Gerenciamento de projetos" },
    { name: "Feedbacks", description: "Gerenciamento de feedbacks" },
    { name: "Notifications", description: "Gerenciamento de notificações" },
    { name: "Project Students", description: "Gerenciamento de alunos em projetos" },
    { name: "Mediator", description: "Endpoints para integração com API de mediador" },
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
      ErrorResponse: {
        type: "object",
        properties: {
          message: {
            type: "string",
            example: "Invalid credentials",
          },
        },
        required: ["message"],
      },
      LoginRequest: {
        type: "object",
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "usuario@email.com",
          },
          password: {
            type: "string",
            example: "senha-forte",
          },
        },
        required: ["email", "password"],
      },
      LoginResponse: {
        type: "object",
        properties: {
          accessToken: {
            type: "string",
            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
          },
          user: {
            $ref: "#/components/schemas/PublicUser",
          },
        },
        required: ["accessToken", "user"],
      },
      PublicUser: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            example: "7b9237cf-d8b9-40f2-9f42-c7eb4a40d54a",
          },
          email: {
            type: "string",
            format: "email",
            example: "usuario@email.com",
          },
          name: {
            type: "string",
            nullable: true,
            example: "Usuário Exemplo",
          },
          avatar: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://cdn.conecta-fatec.com/avatars/usuario-exemplo.png",
          },
          phone: {
            type: "string",
            maxLength: 15,
            example: "11999999999",
          },
          phoneIsWhats: {
            type: "boolean",
            example: true,
          },
          role: {
            type: "string",
            enum: ["SOCIETY", "MEDIATOR", "STUDENT", "ADMIN"],
            example: "SOCIETY",
          },
        },
        required: ["id", "email", "phone", "phoneIsWhats", "role"],
      },
      RegisterRequest: {
        type: "object",
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "usuario@email.com",
          },
          password: {
            type: "string",
            example: "senha-forte",
          },
          name: {
            type: "string",
            example: "Usuário Exemplo",
          },
          avatar: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://cdn.conecta-fatec.com/avatars/usuario-exemplo.png",
          },
          phone: {
            type: "string",
            maxLength: 15,
            example: "11999999999",
          },
          phoneIsWhats: {
            type: "boolean",
            default: false,
            example: true,
          },
        },
        required: ["email", "password", "phone"],
      },
      RegisterResponse: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            example: "7b9237cf-d8b9-40f2-9f42-c7eb4a40d54a",
          },
          email: {
            type: "string",
            format: "email",
            example: "usuario@email.com",
          },
          name: {
            type: "string",
            nullable: true,
            example: "Usuário Exemplo",
          },
          avatar: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://cdn.conecta-fatec.com/avatars/usuario-exemplo.png",
          },
          phone: {
            type: "string",
            maxLength: 15,
            example: "11999999999",
          },
          phoneIsWhats: {
            type: "boolean",
            example: true,
          },
        },
        required: ["id", "email", "phone", "phoneIsWhats"],
      },
      UpdateRegisterRequest: {
        type: "object",
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "usuario-atualizado@email.com",
          },
          password: {
            type: "string",
            example: "nova-senha-forte",
          },
          name: {
            type: "string",
            example: "Usuário Atualizado",
          },
          avatar: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://cdn.conecta-fatec.com/avatars/usuario-atualizado.png",
          },
          phone: {
            type: "string",
            maxLength: 15,
            example: "11999999999",
          },
          phoneIsWhats: {
            type: "boolean",
            example: true,
          },
        },
        required: ["email", "password", "name", "avatar", "phone", "phoneIsWhats"],
      },
      PatchRegisterRequest: {
        type: "object",
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "usuario-atualizado@email.com",
          },
          password: {
            type: "string",
            example: "nova-senha-forte",
          },
          name: {
            type: "string",
            example: "Usuário Atualizado",
          },
          avatar: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://cdn.conecta-fatec.com/avatars/usuario-atualizado.png",
          },
          phone: {
            type: "string",
            maxLength: 15,
            example: "11999999999",
          },
          phoneIsWhats: {
            type: "boolean",
            example: true,
          },
        },
      },
      CreateProposalRequest: {
        type: "object",
        properties: {
          title: {
            type: "string",
            example: "Mobilidade Inteligente no Campus",
          },
          description: {
            type: "string",
            example: "Uma proposta para otimizar o transporte interno e a acessibilidade no campus.",
          },
          submissionDate: {
            type: "string",
            format: "date-time",
            example: "2026-04-26T10:00:00.000Z",
          },
          status: {
            type: "string",
            example: "SUBMITTED",
          },
          attachments: {
            type: "string",
            format: "byte",
            example: "cGxhbm8tZGUtbW9iaWxpZGFkZS12MQ==",
          },
          optionalContactPhone: {
            type: "string",
            maxLength: 15,
            nullable: true,
            example: "11999999999",
          },
          optionalContactPhoneIsWhats: {
            type: "boolean",
            default: false,
            example: true,
          },
          optionalContactEmail: {
            type: "string",
            format: "email",
            maxLength: 100,
            nullable: true,
            example: "proposal-contact@example.com",
          },
        },
        required: ["title", "description", "submissionDate", "status", "attachments"],
      },
      UpdateProposalRequest: {
        type: "object",
        properties: {
          title: {
            type: "string",
            example: "Mobilidade Inteligente no Campus (Atualizado)",
          },
          description: {
            type: "string",
            example: "Uma proposta atualizada para otimizar o transporte interno e a acessibilidade no campus.",
          },
          submissionDate: {
            type: "string",
            format: "date-time",
            example: "2026-04-26T10:00:00.000Z",
          },
          status: {
            type: "string",
            example: "IN_REVIEW",
          },
          mediatorNotes: {
            type: "string",
            description: "Mensagem do mediador ao autor. Enviada na notificação; ignorada se o usuário não for MEDIATOR/ADMIN.",
            example: "Ótima ideia! Encaminhamos para o curso de ADS.",
          },
          attachments: {
            type: "string",
            format: "byte",
            example: "cGxhbm8tZGUtbW9iaWxpZGFkZS12Mg==",
          },
          optionalContactPhone: {
            type: "string",
            maxLength: 15,
            nullable: true,
            example: "11999999999",
          },
          optionalContactPhoneIsWhats: {
            type: "boolean",
            default: false,
            example: true,
          },
          optionalContactEmail: {
            type: "string",
            format: "email",
            maxLength: 100,
            nullable: true,
            example: "proposal-contact-updated@example.com",
          },
        },
      },
      ProposalAuthor: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            example: "7b9237cf-d8b9-40f2-9f42-c7eb4a40d54a",
          },
          email: {
            type: "string",
            format: "email",
            example: "usuario@email.com",
          },
          name: {
            type: "string",
            nullable: true,
            example: "Usuário Exemplo",
          },
          avatar: {
            type: "string",
            format: "uri",
            nullable: true,
            example: "https://cdn.conecta-fatec.com/avatars/usuario-exemplo.png",
          },
          role: {
            type: "string",
            enum: ["SOCIETY", "MEDIATOR", "STUDENT", "ADMIN"],
            example: "SOCIETY",
          },
        },
        required: ["id", "email", "role"],
      },
      CreateProposalResponse: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            example: "1f4d3c20-7f52-4c1f-b9ef-93cd5b8db001",
          },
          title: {
            type: "string",
            example: "Mobilidade Inteligente no Campus",
          },
          description: {
            type: "string",
            example: "Uma proposta para otimizar o transporte interno e a acessibilidade no campus.",
          },
          submissionDate: {
            type: "string",
            format: "date-time",
            example: "2026-04-26T10:00:00.000Z",
          },
          status: {
            type: "string",
            example: "SUBMITTED",
          },
          attachments: {
            type: "string",
            format: "byte",
            example: "cGxhbm8tZGUtbW9iaWxpZGFkZS12MQ==",
          },
          optionalContactPhone: {
            type: "string",
            maxLength: 15,
            nullable: true,
            example: "11999999999",
          },
          optionalContactPhoneIsWhats: {
            type: "boolean",
            example: true,
          },
          optionalContactEmail: {
            type: "string",
            format: "email",
            maxLength: 100,
            nullable: true,
            example: "proposal-contact@example.com",
          },
          user: {
            $ref: "#/components/schemas/ProposalAuthor",
          },
        },
        required: [
          "id",
          "title",
          "description",
          "submissionDate",
          "status",
          "attachments",
          "optionalContactPhoneIsWhats",
          "user",
        ],
      },
      ProposalListItem: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            example: "1f4d3c20-7f52-4c1f-b9ef-93cd5b8db001",
          },
          title: {
            type: "string",
            example: "Mobilidade Inteligente no Campus",
          },
          description: {
            type: "string",
            example: "Uma proposta para otimizar o transporte interno e a acessibilidade no campus.",
          },
          submissionDate: {
            type: "string",
            format: "date-time",
            example: "2026-04-26T10:00:00.000Z",
          },
          status: {
            type: "string",
            example: "SUBMITTED",
          },
          attachments: {
            type: "string",
            format: "byte",
            example: "cGxhbm8tZGUtbW9iaWxpZGFkZS12MQ==",
          },
          optionalContactPhone: {
            type: "string",
            maxLength: 15,
            nullable: true,
            example: "11999999999",
          },
          optionalContactPhoneIsWhats: {
            type: "boolean",
            example: false,
          },
          optionalContactEmail: {
            type: "string",
            format: "email",
            maxLength: 100,
            nullable: true,
            example: "proposal-contact@example.com",
          },
          user: {
            $ref: "#/components/schemas/ProposalAuthor",
          },
        },
        required: [
          "id",
          "title",
          "description",
          "submissionDate",
          "status",
          "attachments",
          "optionalContactPhoneIsWhats",
          "user",
        ],
      },
      ProposalListResponse: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              $ref: "#/components/schemas/ProposalListItem",
            },
          },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          totalItems: { type: "integer", example: 42 },
          totalPages: { type: "integer", example: 5 },
        },
        required: ["items", "page", "limit", "totalItems", "totalPages"],
      },
      Course: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Systems Analysis" },
          description: { type: "string", nullable: true, example: "Technology projects" },
        },
        required: ["id", "name"],
      },
      CreateCourseRequest: {
        type: "object",
        properties: {
          name: { type: "string", example: "Systems Analysis" },
          description: { type: "string", example: "Technology projects" },
        },
        required: ["name"],
      },
      UpdateCourseRequest: {
        type: "object",
        properties: {
          name: { type: "string", example: "Systems Analysis" },
          description: { type: "string", example: "Technology projects" },
        },
      },
      Project: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string", example: "Campus Mobility Platform" },
          description: { type: "string", example: "Build a prototype" },
          deadline: { type: "string", format: "date-time", nullable: true },
          status: { type: "string", example: "ACTIVE" },
          attachments: { type: "string", nullable: true, example: "brief" },
          courseId: { type: "string", format: "uuid" },
          proposalId: { type: "string", format: "uuid" },
          selectedFeedbackId: { type: "string", format: "uuid", nullable: true },
          completionSummary: { type: "string", nullable: true },
          technicalDetails: { type: "string", nullable: true },
          outcome: { type: "string", enum: ["SUCCESS", "UNSUCCESSFUL"], nullable: true },
          publishToCommunity: { type: "boolean", example: false },
          completedAt: { type: "string", format: "date-time", nullable: true },
        },
        required: ["id", "title", "description", "status", "courseId", "proposalId", "publishToCommunity"],
      },
      ProjectFile: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          projectId: { type: "string", format: "uuid" },
          kind: { type: "string", enum: ["PHOTO", "REPORT"] },
          fileName: { type: "string", example: "relatorio-final.pdf" },
          mimeType: { type: "string", example: "application/pdf" },
          size: { type: "integer", example: 204800 },
          createdAt: { type: "string", format: "date-time" },
        },
        required: ["id", "projectId", "kind", "fileName", "mimeType", "size", "createdAt"],
      },
      ShowcaseProject: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string" },
          description: { type: "string" },
          completionSummary: { type: "string" },
          technicalDetails: { type: "string" },
          outcome: { type: "string", enum: ["SUCCESS", "UNSUCCESSFUL"] },
          completedAt: { type: "string", format: "date-time" },
          courseName: { type: "string", example: "Análise e Desenvolvimento de Sistemas" },
          files: { type: "array", items: { $ref: "#/components/schemas/ProjectFile" } },
        },
        required: ["id", "title", "description", "completionSummary", "technicalDetails", "outcome", "completedAt", "courseName", "files"],
      },
      CompleteProjectRequest: {
        type: "object",
        properties: {
          completionSummary: { type: "string", minLength: 30, maxLength: 5000 },
          technicalDetails: { type: "string", minLength: 30, maxLength: 5000 },
          outcome: { type: "string", enum: ["SUCCESS", "UNSUCCESSFUL"] },
          publishToCommunity: { type: "boolean" },
          photos: {
            type: "array",
            maxItems: 3,
            items: { type: "string", format: "binary" },
            description: "Até 3 imagens JPEG, PNG ou WEBP com no máximo 5 MB cada.",
          },
          report: {
            type: "string",
            format: "binary",
            description: "1 relatório PDF ou DOCX com no máximo 10 MB.",
          },
        },
        required: ["completionSummary", "technicalDetails", "outcome", "publishToCommunity"],
      },
      CreateProjectRequest: {
        type: "object",
        properties: {
          title: { type: "string", example: "Campus Mobility Platform" },
          description: { type: "string", example: "Build a prototype" },
          deadline: { type: "string", format: "date-time" },
          status: { type: "string", example: "ACTIVE" },
          attachments: { type: "string", example: "brief" },
          courseId: { type: "string", format: "uuid" },
          proposalId: { type: "string", format: "uuid" },
          selectedFeedbackId: { type: "string", format: "uuid" },
        },
        required: ["title", "description", "status", "courseId", "proposalId"],
      },
      UpdateProjectRequest: {
        type: "object",
        properties: {
          title: { type: "string", example: "Campus Mobility Platform" },
          description: { type: "string", example: "Build a prototype" },
          deadline: { type: "string", format: "date-time" },
          status: { type: "string", example: "ACTIVE" },
          attachments: { type: "string", example: "brief" },
          courseId: { type: "string", format: "uuid" },
          proposalId: { type: "string", format: "uuid" },
          selectedFeedbackId: { type: "string", format: "uuid" },
        },
      },
      Feedback: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          comment: { type: "string", nullable: true },
          attachments: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          userId: { type: "string", format: "uuid" },
          projectId: { type: "string", format: "uuid" },
        },
        required: ["id", "createdAt", "userId", "projectId"],
      },
      CreateFeedbackRequest: {
        type: "object",
        properties: {
          comment: { type: "string" },
          attachments: { type: "string" },
          userId: { type: "string", format: "uuid" },
          projectId: { type: "string", format: "uuid" },
        },
        required: ["userId", "projectId"],
      },
      UpdateFeedbackRequest: {
        type: "object",
        properties: {
          comment: { type: "string" },
          attachments: { type: "string" },
        },
      },
      Notification: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          type: {
            type: "string",
            enum: ["PROPOSAL_SUBMITTED", "PROPOSAL_STATUS_CHANGED", "PROPOSAL_CONVERTED_TO_PROJECT", "GENERAL"],
          },
          title: { type: "string", example: "Proposta aprovada" },
          message: { type: "string", example: "Sua proposta \"Horta comunitária\" foi aprovada." },
          link: { type: "string", nullable: true, example: "/minhas-propostas" },
          proposalId: { type: "string", format: "uuid", nullable: true },
          readAt: { type: "string", format: "date-time", nullable: true },
          active: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          userId: { type: "string", format: "uuid" },
        },
        required: ["id", "type", "title", "message", "active", "createdAt", "userId"],
      },
      CreateNotificationRequest: {
        type: "object",
        properties: {
          userId: { type: "string", format: "uuid" },
          title: { type: "string", example: "Aviso" },
          message: { type: "string", example: "Reunião com os grupos na sexta-feira." },
          link: { type: "string", example: "/acompanhar-projetos" },
        },
        required: ["message", "userId"],
      },
      UpdateNotificationRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          message: { type: "string" },
          link: { type: "string" },
        },
      },
      ProjectStudent: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          projectId: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
        },
        required: ["id", "projectId", "userId"],
      },
      CreateProjectStudentRequest: {
        type: "object",
        properties: {
          projectId: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
        },
        required: ["projectId", "userId"],
      },
      UpdateProjectStudentRequest: {
        type: "object",
        properties: {
          projectId: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
        },
      },
      PaginatedResponse: {
        type: "object",
        properties: {
          items: { type: "array", items: { type: "object" } },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          totalItems: { type: "integer", example: 1 },
          totalPages: { type: "integer", example: 1 },
        },
        required: ["items", "page", "limit", "totalItems", "totalPages"],
      },
      RootResponse: {
        type: "object",
        properties: {
          message: {
            type: "string",
            example: "Tempo Justo API is running!",
          },
        },
        required: ["message"],
      },
    },
  },
  paths: swaggerPaths,
};

export { swaggerDocument };
