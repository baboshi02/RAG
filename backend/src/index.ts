import express from "express";
import multer from "multer";
import { getPdfPages } from "./utils/pdf";
import { Pinecone } from "@pinecone-database/pinecone";
import path from "path";
import dotenv from "dotenv";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
dotenv.config({ debug: true });
const PORT = process.env.PORT;
const PINECONE_API = process.env.PINECONE_API;
// Initialization outside the route
console.log("DEBUG PATH:", path.resolve(".env"));
console.log("DEBUG VALUE:", process.env.PINECONE_API);
const prepareIndex = async (indexName: string) => {
  if (!PORT || !PINECONE_API) {
    return console.log("supply port and pinecone api in process");
  }
  const pc = new Pinecone({ apiKey: PINECONE_API });
  const projectDetails = await pc
    .describeIndex(indexName)
    .catch(() => "Not found");
  console.log("Project connection test:", projectDetails);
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
};

app.post("/pdf", upload.single("document"), async (req, res) => {
  console.log("API: ", PINECONE_API);
  if (!PORT || !PINECONE_API) {
    return res.status(400).send("supply port and pinecone api in process");
  }
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }
    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).send("Please upload a PDF file.");
    }
    const pages = await getPdfPages(req.file.buffer);
    const pc = new Pinecone({ apiKey: PINECONE_API });
    const index_name = "pdf-rag";
    await prepareIndex(index_name);
    const records = pages.map((page, index) => ({
      id: `page-${index}`,
      chunk_text: page,
    }));
    const index = pc.index({ name: index_name, namespace: "general" });
    index.upsertRecords(records as any);
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error processing PDF");
  }
});

app.get("/available-books", (req, res) => {
  res.status(200).json({ message: "Hello world" });
});
app.get("/query/", (req, res) => {
  const { id, question } = req.query;
  console.log("id: ", id);
  console.log("question: ", question);
});

app.listen(PORT, () => console.log("Listening on port ", PORT, "...."));
