// api/chat.js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { messages, system } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY não configurada");
      res
        .status(500)
        .json({ error: "OPENAI_API_KEY não configurada no servidor." });
      return;
    }

    const openAiMessages = [
      { role: "system", content: system },
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini", // você pode trocar depois se quiser
      messages: openAiMessages,
      temperature: 0.4,
    });

    const replyText =
      completion.choices?.[0]?.message?.content?.trim() ||
      "Não consegui gerar uma resposta agora.";

    res.status(200).json({
      content: [{ text: replyText }],
    });
  } catch (error) {
    console.error("Erro em /api/chat:", error);
    res
      .status(500)
      .json({ error: "Erro ao processar a requisição no servidor." });
  }
}