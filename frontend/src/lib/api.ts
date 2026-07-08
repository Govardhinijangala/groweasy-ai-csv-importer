import axios from "axios";
import { ImportResult, PreviewData } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 300_000, // 5 min for large files
});

export async function previewCSV(file: File): Promise<PreviewData> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<PreviewData>("/api/import/preview", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}

export async function importCSV(
  file: File,
  onProgress?: (progress: number) => void
): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<ImportResult>("/api/import", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(Math.min(pct, 20)); // upload = first 20%
      }
    },
  });

  return response.data;
}
