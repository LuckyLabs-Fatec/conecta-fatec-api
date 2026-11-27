import {
  ClassificationInput,
  ClassificationResult,
  ProposalClassifier,
} from "@/domain/contracts/ProposalClassifier";

type AnthropicMessage = {
  role: "user" | "assistant";
  content: string;
};

type AnthropicResponse = {
  content: { type: string; text: string }[];
};

export class AnthropicProposalClassifier implements ProposalClassifier {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(
    apiKey: string = process.env.CLASSIFIER_API_KEY ?? "",
    model: string = process.env.CLASSIFIER_MODEL ?? "claude-haiku-4-5",
  ) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async classify(input: ClassificationInput): Promise<ClassificationResult> {
    const courseList = input.courses
      .map((c) => `- ID: ${c.id}\n  Nome: ${c.name}${c.description ? `\n  Descrição: ${c.description}` : ""}`)
      .join("\n");

    const userMessage = `Classifique esta proposta de projeto para o curso mais adequado.

Proposta:
Título: ${input.proposalTitle}
Descrição: ${input.proposalDescription}

Cursos disponíveis:
${courseList}

Responda APENAS com JSON válido neste formato exato, sem nenhum outro texto:
{"courseId": "<uuid do curso>", "confidence": <número entre 0.0 e 1.0>, "reason": "<explicação breve em português>"}`;

    const messages: AnthropicMessage[] = [{ role: "user", content: userMessage }];

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 256,
        system:
          "Você é um classificador de propostas para uma plataforma de projetos de extensão universitária. " +
          "Sua única função é identificar o curso mais adequado para cada proposta. " +
          "Responda sempre com JSON puro, sem markdown nem texto adicional.",
        messages,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Classifier API error ${response.status}: ${body}`);
    }

    const data = (await response.json()) as AnthropicResponse;
    const text = data.content.find((c) => c.type === "text")?.text ?? "";

    let parsed: { courseId: unknown; confidence: unknown; reason: unknown };

    try {
      parsed = JSON.parse(text) as typeof parsed;
    } catch {
      throw new Error(`Classifier returned invalid JSON: ${text}`);
    }

    if (
      typeof parsed.courseId !== "string" ||
      typeof parsed.confidence !== "number" ||
      typeof parsed.reason !== "string"
    ) {
      throw new Error(`Classifier returned unexpected shape: ${text}`);
    }

    return {
      courseId: parsed.courseId,
      confidence: parsed.confidence,
      reason: parsed.reason,
    };
  }
}
