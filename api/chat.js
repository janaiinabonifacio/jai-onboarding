// api/chat.js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { messages, system } = body;

    if (!process.env.OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY não configurada");
      return new Response(
        JSON.stringify({ error: "OPENAI_API_KEY não configurada." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Monta as mensagens no formato que a OpenAI espera
    const openAiMessages = [
      { role: "system", content: system },
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini", // pode trocar depois se quiser
      messages: openAiMessages,
      temperature: 0.4,
    });

    const replyText =
      completion.choices?.[0]?.message?.content?.trim() ||
      "Não consegui gerar uma resposta agora.";

    // Formato que o front espera
    return Response.json({
      content: [{ text: replyText }],
    });
  } catch (error) {
    console.error("Erro em /api/chat:", error);

    return new Response(
      JSON.stringify({ error: "Erro ao processar a requisição." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}