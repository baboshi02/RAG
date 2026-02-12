import { Router } from "express";
import multer from "multer";
import { formatPages } from "../utils/pinecone";
import { getPdfPages } from "../utils/pdf";
import { prepareIndex } from "../utils/pinecone";
const router = Router();

const PORT = process.env.PORT;
const PINECONE_API = process.env.PINECONE_API;
const upload = multer({ storage: multer.memoryStorage() });
router.post("/", upload.single("document"), async (req, res) => {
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
    const index_name = "pdf-rag";
    //index part
    const pc = await prepareIndex(index_name, PINECONE_API!);
    const index = pc.index({ name: index_name, namespace: "general" });
    const records = await formatPages(pages);
    index.upsertRecords(records as any);
    //database part
    // await uploadPdf();
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error processing PDF");
  }
});

router.get("/", (req, res) => {
  res.status(200).json({ message: "Hello world" });
});
router.get("/ask", (req, res) => {
  const { id, question } = req.query;
  console.log("id: ", id);
  console.log("question: ", question);
});

export default router;
