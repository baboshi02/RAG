import Groq from "groq-sdk";
export const askAi = async (question: string, pdf_context: any[]) => {
  const groq = new Groq({ apiKey: process.env.GROQ_API });
  const contextString = pdf_context
    .map((item) => item.pageContent || item.text || item)
    .join("\n\n");
  const response = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `You are a RAG LLM. Use the following PDF context to answer the user's question. 
        If the answer isn't in the context, say you don't know.
        
        ### CONTEXT:
        ${contextString}`,
      },
      {
        role: "user",
        content: `Question: ${question}`,
      },
    ],
    model: "llama-3.1-8b-instant",
  });
  return response.choices[0]?.message?.content || "";
};
