import { Pinecone } from "@pinecone-database/pinecone";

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

export const formatPages = async (pages: any[]) => {
  const records = pages.map((page, index) => ({
    id: `page-${index}`,
    chunk_text: page,
  }));
  return records;
};
