import { Router } from "express";
import multer from "multer";
import { formatPages, getEmbeddings } from "../utils/pinecone";
import { getPdfPages } from "../utils/pdf";
import { prepareIndex } from "../utils/pinecone";
import { userModel } from "../models/user";
import { PDFModel } from "../models/pdf";
import { PDF_STATUS } from "../models/pdf";
import dotenv from "dotenv";
import { Types } from "mongoose";
import { askAi } from "../utils/llm";
const router = Router();

dotenv.config();
const PORT = process.env.PORT;
const PINECONE_API = process.env.PINECONE_API;
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("pdf"), async (req, res) => {
  if (!PORT || !PINECONE_API) {
    return res.status(400).send("supply port and pinecone api in process");
  }
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }
    if (!req.body.filename) {
      return res.status(400).send("Please upload filename");
    }
    const filename = req.body.filename;
    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).send("Please upload a PDF file.");
    }
    const pages = await getPdfPages(req.file.buffer);
    const index_name = "pdf-rag";
    const userId: string = (req as any).userId;
    //index part
    const pdfId = new Types.ObjectId();
    const pc = await prepareIndex(index_name, PINECONE_API!);
    const index = pc.index({ name: index_name, namespace: userId });
    const records = await formatPages(pages, pdfId.toString());
    await index.upsertRecords({ records });
    //database part
    const user = await userModel.findOne({ _id: userId });
    const pdf = await PDFModel.create({
      _id: pdfId,
      user: user!._id,
      filename,
      pageCount: pages.length,
      chunkCount: pages.length,
      status: PDF_STATUS.UPLOADING,
    });
    res.status(200).json({ id: pdf.id });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error processing PDF");
  }
});

router.get("/", async (req, res) => {
  const userId: string = (req as any).userId;
  const books = await PDFModel.find({ user: userId });
  res.status(200).json(books);
});
router.post("/ask", async (req, res) => {
  if (!req.body) return res.status(400).json({ message: "Body is empty" });
  if (!req.body.pdfId || !req.body.question)
    return res.status(400).json({ message: "supply pdfId and question" });
  if (!PINECONE_API)
    return res
      .status(400)
      .json({ message: "Please supply available pinecone api" });
  const userId = (req as any).userId;
  const { pdfId, question } = req.body;
  const pdf = await PDFModel.findOne({ id: pdfId, user: userId });
  if (!pdf) return res.status(404).json({ message: "PDF not found" });
  const results = await getEmbeddings(userId, pdf.id, question, PINECONE_API);
  const response = await askAi(question, results);
  return res.status(200).json(response);
});

export default router;
