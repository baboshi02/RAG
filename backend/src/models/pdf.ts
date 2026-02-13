import { model, Schema, Types } from "mongoose";
import { userModel } from "./user";

export enum PDF_STATUS {
  UPLOADING = "uploading",
  PROCESSING = "processing",
  PROCESSED = "processed",
  FAILED = "failed",
}

interface IPDF {
  user: Types.ObjectId;
  filename: string;
  pageCount: number;
  chunkCount: number;
  status: string;
}

const PDFSchema = new Schema<IPDF>(
  {
    user: { type: Schema.Types.ObjectId, ref: userModel },
    filename: { type: String, required: true },
    pageCount: { type: Number, required: true },
    chunkCount: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(PDF_STATUS),
      default: PDF_STATUS.UPLOADING,
    },
  },
  { timestamps: true },
);

export const PDFModel = model("PDF", PDFSchema);
