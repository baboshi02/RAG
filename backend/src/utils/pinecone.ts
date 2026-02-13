import { Pinecone } from "@pinecone-database/pinecone";

interface IPage {
  text: string;
  num: number;
}

export const prepareIndex = async (indexName: string, PINECONE_API: string) => {
  const pc = new Pinecone({ apiKey: PINECONE_API });
  const list = await pc.listIndexes();
  const exists = list?.indexes?.some((idx) => idx.name === indexName);
  if (!exists) {
    await pc.createIndexForModel({
      name: indexName,
      cloud: "aws",
      region: "us-east-1",
      embed: {
        model: "llama-text-embed-v2",
        fieldMap: { text: "chunk_text" },
      },
      waitUntilReady: true,
    });
  }
  return pc;
};

export const formatPages = async (pages: IPage[], pdfId: string) => {
  const records = pages
    .filter((page) => page.text.length > 0)
    .map((page, index) => ({
      id: `page-${index}`,
      chunk_text: page.text,
      pdfId,
    }));

  return records;
};

export const getEmbeddings = async (
  userId: string,
  pdfId: string,
  question: string,
  PINECONE_API: string,
) => {
  const index_name = "pdf-rag";
  const pc = await prepareIndex(index_name, PINECONE_API!);
  const index = pc.index({ name: index_name, namespace: userId });
  index.query;
  const response = await index.searchRecords({
    query: {
      topK: 5,
      inputs: { text: question },
      filter: { pdfId: { $eq: pdfId } },
    },
    fields: ["chunk_text"],
  });
  return response.result.hits.map(
    (hit) => (hit.fields as Record<string, any>)?.chunk_text,
  );
};
