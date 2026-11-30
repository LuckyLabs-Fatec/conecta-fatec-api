import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL is not defined");
}

const adapter = process.env.PRISMA_DRIVER_ADAPTER === "pg"
  ? new PrismaPg({ connectionString })
  : new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

const users = [
  {
    id: "d1111111-1111-4111-8111-111111111111",
    email: "society@example.com",
    password: "society123",
    name: "Representante da Sociedade",
    avatar: "https://cdn.conecta-fatec.com/avatars/society.png",
    phone: "11999999999",
    phoneIsWhats: true,
    role: "SOCIETY",
    active: true,
  },
  {
    id: "d2222222-2222-4222-8222-222222222222",
    email: "mediator@example.com",
    password: "mediator123",
    name: "Pessoa Mediadora",
    avatar: "https://cdn.conecta-fatec.com/avatars/mediator.png",
    phone: "11888888888",
    phoneIsWhats: false,
    role: "MEDIATOR",
    active: true,
  },
  {
    id: "d3333333-3333-4333-8333-333333333333",
    email: "student@example.com",
    password: "student123",
    name: "Estudante Exemplo",
    avatar: null,
    phone: "11777777777",
    phoneIsWhats: true,
    role: "STUDENT",
    active: true,
  },
  {
    id: "d4444444-4444-4444-8444-444444444444",
    email: "lucas@admin.com",
    password: "luckylabs2026",
    name: "Lucas Administrador",
    avatar: null,
    phone: "11666666666",
    phoneIsWhats: false,
    role: "ADMIN",
    active: true,
  },
  {
    id: "d5555555-5555-4555-8555-555555555555",
    email: "gustavo@admin.com",
    password: "luckylabs2026",
    name: "Gustavo Administrador",
    avatar: null,
    phone: "11666666666",
    phoneIsWhats: false,
    role: "ADMIN",
    active: true,
  },
];

const proposals = [
  {
    id: "1f4d3c20-7f52-4c1f-b9ef-93cd5b8db001",
    title: "Mobilidade Inteligente no Câmpus",
    description: "Uma proposta para otimizar o transporte interno e a acessibilidade no câmpus.",
    submissionDate: new Date("2026-04-20T10:00:00.000Z"),
    status: "APPROVED",
    attachments: Buffer.from("plano-de-mobilidade-v1", "utf-8"),
    optionalContactPhone: "11999990001",
    optionalContactPhoneIsWhats: true,
    optionalContactEmail: "mobilidade@example.com",
    createdByUserId: "d1111111-1111-4111-8111-111111111111",
  },
  {
    id: "4ac2a8f0-6e35-4c6b-8a44-c1e8a954b002",
    title: "Programa Comunitário de Reciclagem",
    description: "Uma proposta que conecta estudantes e cooperativas locais para projetos de reciclagem.",
    submissionDate: new Date("2026-04-22T14:30:00.000Z"),
    status: "APPROVED",
    attachments: Buffer.from("anexos-programa-reciclagem", "utf-8"),
    optionalContactPhone: "11999990002",
    optionalContactPhoneIsWhats: false,
    optionalContactEmail: "reciclagem@example.com",
    createdByUserId: "d2222222-2222-4222-8222-222222222222",
  },
  {
    id: "8d9b93f2-cf3a-4d84-b76f-17ecaf6ab003",
    title: "Oficinas de Inclusão Digital",
    description: "Uma proposta de oficinas focadas em alfabetização digital nos bairros do entorno.",
    submissionDate: new Date("2026-04-24T09:15:00.000Z"),
    status: "APPROVED",
    attachments: Buffer.from("material-inclusao-digital", "utf-8"),
    optionalContactPhone: null,
    optionalContactPhoneIsWhats: false,
    optionalContactEmail: "inclusao@example.com",
    createdByUserId: "d1111111-1111-4111-8111-111111111111",
  },
  {
    id: "c0f7b2d1-5b3e-4f0d-9f7a-6b4b9b8dc004",
    title: "Horta Comunitária Sustentável",
    description: "Uma proposta para implantar uma horta comunitária com participação de estudantes e moradores.",
    submissionDate: new Date("2026-04-25T13:40:00.000Z"),
    status: "IN_REVIEW",
    attachments: Buffer.from("projeto-horta-comunitaria", "utf-8"),
    optionalContactPhone: "11999990004",
    optionalContactPhoneIsWhats: true,
    optionalContactEmail: null,
    createdByUserId: "d3333333-3333-4333-8333-333333333333",
  },
  {
    id: "f1a8d3e4-9c0b-4ad8-8c2e-7a3a0f6dd005",
    title: "Ponto de Apoio Psicológico Itinerante",
    description: "Uma proposta para levar atendimento e orientação psicológica a diferentes espaços do câmpus.",
    submissionDate: new Date("2026-04-26T08:20:00.000Z"),
    status: "IN_REVIEW",
    attachments: Buffer.from("roteiro-apoio-psicologico", "utf-8"),
    optionalContactPhone: null,
    optionalContactPhoneIsWhats: false,
    optionalContactEmail: "apoio@example.com",
    createdByUserId: "d2222222-2222-4222-8222-222222222222",
  },
  {
    id: "a7b6c5d4-e3f2-4a19-b8c7-9d0e1f2a3b06",
    title: "Laboratório Aberto de Inovação",
    description: "Uma proposta para abrir um espaço colaborativo voltado à prototipagem e a soluções para a comunidade.",
    submissionDate: new Date("2026-04-27T16:10:00.000Z"),
    status: "APPROVED",
    attachments: Buffer.from("laboratorio-aberto-inovacao", "utf-8"),
    optionalContactPhone: "11999990006",
    optionalContactPhoneIsWhats: true,
    optionalContactEmail: "inovacao@example.com",
    createdByUserId: "d1111111-1111-4111-8111-111111111111",
  },
  {
    id: "b9c8d7e6-f5a4-4b3c-9d2e-1f0a2b3c4d07",
    title: "Campanha de Economia de Energia",
    description: "Uma proposta para reduzir o consumo de energia com ações educativas e melhorias operacionais.",
    submissionDate: new Date("2026-04-28T11:05:00.000Z"),
    status: "REJECTED",
    attachments: Buffer.from("campanha-economia-energia", "utf-8"),
    optionalContactPhone: "11999990007",
    optionalContactPhoneIsWhats: false,
    optionalContactEmail: null,
    createdByUserId: "d3333333-3333-4333-8333-333333333333",
  },
  {
    id: "c2d3e4f5-a6b7-4c8d-9e0f-1a2b3c4d5e08",
    title: "Agenda Online para a Associação de Bairro",
    description: "Uma proposta para substituir o caderno de agendamentos da associação por um sistema simples, acessível pelo celular.",
    submissionDate: new Date("2026-03-02T10:30:00.000Z"),
    status: "APPROVED",
    attachments: Buffer.from("sem-anexos", "utf-8"),
    optionalContactPhone: "11999990008",
    optionalContactPhoneIsWhats: true,
    optionalContactEmail: "associacao@example.com",
    createdByUserId: "d1111111-1111-4111-8111-111111111111",
  },
  {
    id: "d3e4f5a6-b7c8-4d9e-8f0a-2b3c4d5e6f09",
    title: "Mapa de Acessibilidade do Centro",
    description: "Uma proposta para mapear calçadas, rampas e pontos sem acessibilidade no centro da cidade e divulgar o resultado para a população.",
    submissionDate: new Date("2026-03-10T15:00:00.000Z"),
    status: "APPROVED",
    attachments: Buffer.from("sem-anexos", "utf-8"),
    optionalContactPhone: null,
    optionalContactPhoneIsWhats: false,
    optionalContactEmail: "acessibilidade@example.com",
    createdByUserId: "d1111111-1111-4111-8111-111111111111",
  },
];

const courses = [
  {
    id: "e1111111-1111-4111-8111-111111111111",
    name: "Análise de Sistemas",
    description: "Projetos de tecnologia conectados às necessidades da comunidade.",
  },
  {
    id: "e2222222-2222-4222-8222-222222222222",
    name: "Gestão de Negócios",
    description: "Projetos de impacto operacional e social.",
  },
];

const projects = [
  {
    id: "f1111111-1111-4111-8111-111111111111",
    title: "Plataforma de Mobilidade do Câmpus",
    description: "Construir um protótipo para organizar solicitações de mobilidade no câmpus.",
    deadline: new Date("2026-06-30T00:00:00.000Z"),
    status: "IN_DEVELOPMENT",
    attachments: "resumo-do-projeto-de-mobilidade",
    courseId: "e1111111-1111-4111-8111-111111111111",
    proposalId: "1f4d3c20-7f52-4c1f-b9ef-93cd5b8db001",
    selectedFeedbackId: "a1111111-1111-4111-8111-111111111111",
  },
  {
    id: "f2222222-2222-4222-8222-222222222222",
    title: "Fluxo Comunitário de Reciclagem",
    description: "Definir um fluxo de reciclagem com cooperativas parceiras.",
    deadline: new Date("2026-07-15T00:00:00.000Z"),
    status: "PENDING",
    attachments: "resumo-do-projeto-de-reciclagem",
    courseId: "e2222222-2222-4222-8222-222222222222",
    proposalId: "4ac2a8f0-6e35-4c6b-8a44-c1e8a954b002",
    selectedFeedbackId: "a2222222-2222-4222-8222-222222222222",
  },
];

// Completed projects published to the community showcase (/vitrine).
const showcaseProjects = [
  {
    id: "f3333333-3333-4333-8333-333333333333",
    title: "Agenda Online da Associação de Bairro",
    description: "Sistema web para a associação de moradores agendar o uso do salão comunitário.",
    deadline: new Date("2026-06-20T00:00:00.000Z"),
    courseId: "e1111111-1111-4111-8111-111111111111",
    proposalId: "c2d3e4f5-a6b7-4c8d-9e0f-1a2b3c4d5e08",
    outcome: "SUCCESS",
    completedAt: new Date("2026-06-18T18:00:00.000Z"),
    completionSummary:
      "A associação trocou o caderno de papel por uma agenda online. Os moradores reservam o salão pelo celular e a diretoria aprova os pedidos em um painel. Em dois meses de uso foram feitas mais de 120 reservas, sem conflito de horários.",
    technicalDetails:
      "Aplicação Next.js com banco PostgreSQL, publicada em hospedagem gratuita. Login por e-mail, confirmação de reserva pelo WhatsApp e painel administrativo para a diretoria. A equipe fez testes de usabilidade com 8 moradores antes da entrega.",
    cover: { color: "#005C6D", accent: "#7FD1DE", label: "Agenda Online" },
    students: [{ id: "b3333333-3333-4333-8333-333333333333", groupName: "Grupo Gama" }],
  },
  {
    id: "f4444444-4444-4444-8444-444444444444",
    title: "Mapa Colaborativo de Acessibilidade",
    description: "Levantamento e mapa online dos pontos de acessibilidade no centro da cidade.",
    deadline: new Date("2026-07-10T00:00:00.000Z"),
    courseId: "e1111111-1111-4111-8111-111111111111",
    proposalId: "d3e4f5a6-b7c8-4d9e-8f0a-2b3c4d5e6f09",
    outcome: "SUCCESS",
    completedAt: new Date("2026-07-08T17:30:00.000Z"),
    completionSummary:
      "Os estudantes percorreram 42 quarteirões do centro e registraram 310 pontos: rampas, calçadas danificadas, faixas elevadas e pisos táteis. O mapa foi entregue à prefeitura e está aberto para a população enviar novos pontos.",
    technicalDetails:
      "Coleta feita com formulário offline no celular, com foto e geolocalização. Os dados alimentam um mapa Leaflet com filtros por tipo de problema. Pontos enviados pela população passam por moderação antes de aparecer.",
    cover: { color: "#B20000", accent: "#FFB3B3", label: "Mapa de Acessibilidade" },
    students: [{ id: "b4444444-4444-4444-8444-444444444444", groupName: "Grupo Delta" }],
  },
  {
    id: "f5555555-5555-4555-8555-555555555555",
    title: "Oficinas de Inclusão Digital na Comunidade",
    description: "Ciclo de oficinas de uso do celular e serviços digitais para moradores do entorno.",
    deadline: new Date("2026-08-30T00:00:00.000Z"),
    courseId: "e2222222-2222-4222-8222-222222222222",
    proposalId: "8d9b93f2-cf3a-4d84-b76f-17ecaf6ab003",
    outcome: "SUCCESS",
    completedAt: new Date("2026-08-28T20:00:00.000Z"),
    completionSummary:
      "Foram 10 encontros aos sábados, com 64 participantes, a maioria acima de 60 anos. Os temas foram WhatsApp, golpes digitais, gov.br e agendamento de consultas. 85% dos participantes disseram que passaram a resolver sozinhos ao menos um serviço on-line.",
    technicalDetails:
      "Material didático em linguagem simples, com apostila impressa em letra grande. Cada turma tinha um estudante monitor para cada quatro participantes. A avaliação foi feita com questionário antes e depois das oficinas.",
    cover: { color: "#1A4F9C", accent: "#A9C7F5", label: "Inclusão Digital" },
    students: [{ id: "b5555555-5555-4555-8555-555555555555", groupName: "Grupo Épsilon" }],
  },
  {
    id: "f6666666-6666-4666-8666-666666666666",
    title: "Protótipo de Laboratório Aberto de Inovação",
    description: "Estudo de viabilidade e piloto de um espaço maker aberto à comunidade.",
    deadline: new Date("2026-09-30T00:00:00.000Z"),
    courseId: "e2222222-2222-4222-8222-222222222222",
    proposalId: "a7b6c5d4-e3f2-4a19-b8c7-9d0e1f2a3b06",
    outcome: "UNSUCCESSFUL",
    completedAt: new Date("2026-09-25T19:00:00.000Z"),
    completionSummary:
      "O piloto funcionou por quatro semanas, mas não atingiu o público esperado: a média foi de 6 visitantes por dia, contra a meta de 20. A equipe concluiu que o horário e a falta de divulgação nos bairros foram os principais obstáculos.",
    technicalDetails:
      "Foram feitos o levantamento de equipamentos, o plano de custos e um piloto com impressora 3D e kits de eletrônica emprestados. Lições aprendidas: abrir à noite e aos fins de semana, firmar parcerias com escolas e começar com oficinas guiadas em vez de horário livre.",
    cover: { color: "#8A5A00", accent: "#FFD27F", label: "Laboratório Aberto" },
    students: [{ id: "b6666666-6666-4666-8666-666666666666", groupName: "Grupo Zeta" }],
  },
];

const escapeXml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Simple SVG cover so the showcase cards have an image without binary fixtures. */
const buildCoverSvg = ({ color, accent, label }, variant) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <rect width="800" height="450" fill="${color}"/>
  <circle cx="${variant ? 120 : 680}" cy="${variant ? 360 : 90}" r="220" fill="${accent}" opacity="0.35"/>
  <circle cx="${variant ? 700 : 140}" cy="${variant ? 80 : 380}" r="120" fill="${accent}" opacity="0.25"/>
  <text x="400" y="235" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="#ffffff">${escapeXml(label)}</text>
  <text x="400" y="285" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#ffffff" opacity="0.85">Conecta Fatec</text>
</svg>`,
  "utf-8",
);

const toPdfText = (value) => value
  .normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[\\()]/g, (char) => `\\${char}`);

/** Minimal one-page PDF used as the final report fixture. */
const buildReportPdf = (title, summary) => {
  const words = toPdfText(summary).split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 85) {
      lines.push(current);
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current);

  const textOps = [
    "BT /F1 18 Tf 50 780 Td",
    `(Relatorio final - ${toPdfText(title)}) Tj`,
    "/F1 11 Tf 0 -30 Td 14 TL",
    ...lines.map((line) => `(${line}) '`),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(textOps, "latin1")} >>\nstream\n${textOps}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
};

const showcaseFiles = showcaseProjects.flatMap((project, index) => {
  const suffix = String(index + 1).padStart(12, "0");
  const slug = project.title
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return [0, 1].map((variant) => {
    const data = buildCoverSvg(project.cover, variant);
    return {
      id: `9a${variant}00000-0000-4000-8000-${suffix}`,
      projectId: project.id,
      kind: "PHOTO",
      fileName: `${slug}-foto-${variant + 1}.svg`,
      mimeType: "image/svg+xml",
      data,
    };
  }).concat({
    id: `9b000000-0000-4000-8000-${suffix}`,
    projectId: project.id,
    kind: "REPORT",
    fileName: `${slug}-relatorio-final.pdf`,
    mimeType: "application/pdf",
    data: buildReportPdf(project.title, project.completionSummary),
  });
});

const feedbacks = [
  {
    id: "a1111111-1111-4111-8111-111111111111",
    comment: "Priorizar rotas acessíveis e os horários de pico das aulas.",
    attachments: "anotacoes-de-feedback-de-mobilidade",
    userId: "d2222222-2222-4222-8222-222222222222",
    projectId: "f1111111-1111-4111-8111-111111111111",
  },
  {
    id: "a2222222-2222-4222-8222-222222222222",
    comment: "Mapear os pontos de coleta antes da implementação.",
    attachments: "anotacoes-de-feedback-de-reciclagem",
    userId: "d1111111-1111-4111-8111-111111111111",
    projectId: "f2222222-2222-4222-8222-222222222222",
  },
];

const projectStudents = [
  {
    id: "b1111111-1111-4111-8111-111111111111",
    projectId: "f1111111-1111-4111-8111-111111111111",
    userId: "d3333333-3333-4333-8333-333333333333",
    groupName: "Grupo Alpha",
  },
  {
    id: "b2222222-2222-4222-8222-222222222222",
    projectId: "f2222222-2222-4222-8222-222222222222",
    userId: "d3333333-3333-4333-8333-333333333333",
    groupName: "Grupo Beta",
  },
];

const notifications = [
  {
    id: "c1111111-1111-4111-8111-111111111111",
    message: "Sua proposta foi recebida.",
    userId: "d1111111-1111-4111-8111-111111111111",
  },
  {
    id: "c2222222-2222-4222-8222-222222222222",
    message: "Um projeto recebeu novo feedback.",
    userId: "d3333333-3333-4333-8333-333333333333",
  },
];

async function main() {
  for (const user of users) {
    const passwordHash = await hash(user.password, 8);

    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        avatar: user.avatar,
        phone: user.phone,
        phoneIsWhats: user.phoneIsWhats,
        passwordHash,
        role: user.role,
        active: user.active,
      },
      create: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        phone: user.phone,
        phoneIsWhats: user.phoneIsWhats,
        passwordHash,
        role: user.role,
        active: user.active,
      },
    });
  }

  for (const proposal of proposals) {
    await prisma.proposal.upsert({
      where: { id: proposal.id },
      update: {
        title: proposal.title,
        description: proposal.description,
        submissionDate: proposal.submissionDate,
        status: proposal.status,
        attachments: proposal.attachments,
        optionalContactPhone: proposal.optionalContactPhone,
        optionalContactPhoneIsWhats: proposal.optionalContactPhoneIsWhats,
        optionalContactEmail: proposal.optionalContactEmail,
        createdBy: {
          connect: {
            id: proposal.createdByUserId,
          },
        },
      },
      create: {
        id: proposal.id,
        title: proposal.title,
        description: proposal.description,
        submissionDate: proposal.submissionDate,
        status: proposal.status,
        attachments: proposal.attachments,
        optionalContactPhone: proposal.optionalContactPhone,
        optionalContactPhoneIsWhats: proposal.optionalContactPhoneIsWhats,
        optionalContactEmail: proposal.optionalContactEmail,
        createdBy: {
          connect: {
            id: proposal.createdByUserId,
          },
        },
      },
    });
  }

  for (const course of courses) {
    await prisma.course.upsert({
      where: { id: course.id },
      update: {
        name: course.name,
        description: course.description,
      },
      create: course,
    });
  }

  for (const project of projects) {
    await prisma.project.upsert({
      where: { id: project.id },
      update: {
        title: project.title,
        description: project.description,
        deadline: project.deadline,
        status: project.status,
        attachments: project.attachments,
        course: { connect: { id: project.courseId } },
        proposal: { connect: { id: project.proposalId } },
      },
      create: {
        id: project.id,
        title: project.title,
        description: project.description,
        deadline: project.deadline,
        status: project.status,
        attachments: project.attachments,
        course: { connect: { id: project.courseId } },
        proposal: { connect: { id: project.proposalId } },
      },
    });
  }

  for (const feedback of feedbacks) {
    await prisma.feedback.upsert({
      where: { id: feedback.id },
      update: {
        comment: feedback.comment,
        attachments: feedback.attachments,
        user: { connect: { id: feedback.userId } },
        project: { connect: { id: feedback.projectId } },
      },
      create: {
        id: feedback.id,
        comment: feedback.comment,
        attachments: feedback.attachments,
        user: { connect: { id: feedback.userId } },
        project: { connect: { id: feedback.projectId } },
      },
    });
  }

  for (const project of projects) {
    await prisma.project.update({
      where: { id: project.id },
      data: {
        selectedFeedback: { connect: { id: project.selectedFeedbackId } },
      },
    });
  }

  for (const projectStudent of projectStudents) {
    await prisma.projectStudent.upsert({
      where: {
        projectId_userId: {
          projectId: projectStudent.projectId,
          userId: projectStudent.userId,
        },
      },
      update: {
        project: { connect: { id: projectStudent.projectId } },
        user: { connect: { id: projectStudent.userId } },
        groupName: projectStudent.groupName ?? null,
      },
      create: {
        id: projectStudent.id,
        project: { connect: { id: projectStudent.projectId } },
        user: { connect: { id: projectStudent.userId } },
        groupName: projectStudent.groupName ?? null,
      },
    });
  }

  for (const project of showcaseProjects) {
    const data = {
      title: project.title,
      description: project.description,
      deadline: project.deadline,
      status: "COMPLETED",
      active: true,
      completionSummary: project.completionSummary,
      technicalDetails: project.technicalDetails,
      outcome: project.outcome,
      publishToCommunity: true,
      completedAt: project.completedAt,
      course: { connect: { id: project.courseId } },
      proposal: { connect: { id: project.proposalId } },
    };

    await prisma.project.upsert({
      where: { id: project.id },
      update: data,
      create: { id: project.id, ...data },
    });

    for (const student of project.students) {
      await prisma.projectStudent.upsert({
        where: {
          projectId_userId: {
            projectId: project.id,
            userId: "d3333333-3333-4333-8333-333333333333",
          },
        },
        update: { groupName: student.groupName, active: true },
        create: {
          id: student.id,
          project: { connect: { id: project.id } },
          user: { connect: { id: "d3333333-3333-4333-8333-333333333333" } },
          groupName: student.groupName,
        },
      });
    }
  }

  for (const file of showcaseFiles) {
    const data = {
      kind: file.kind,
      fileName: file.fileName,
      mimeType: file.mimeType,
      size: file.data.length,
      data: file.data,
    };

    await prisma.projectFile.upsert({
      where: { id: file.id },
      update: data,
      create: { id: file.id, project: { connect: { id: file.projectId } }, ...data },
    });
  }

  for (const notification of notifications) {
    await prisma.notification.upsert({
      where: { id: notification.id },
      update: {
        message: notification.message,
        user: { connect: { id: notification.userId } },
      },
      create: {
        id: notification.id,
        message: notification.message,
        user: { connect: { id: notification.userId } },
      },
    });
  }

  console.log(
    `Seed concluído: ${users.length} usuários, ${proposals.length} propostas, ${courses.length} cursos, ${projects.length + showcaseProjects.length} projetos (${showcaseProjects.length} na vitrine), ${feedbacks.length} feedbacks, ${projectStudents.length} estudantes de projeto e ${notifications.length} notificações inseridos/atualizados.`,
  );
}

main()
  .catch((error) => {
    console.error("Falha no seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
