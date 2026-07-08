export interface CRMRecord {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: string;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
}

export interface PreviewData {
  total: number;
  headers: string[];
  records: Record<string, string>[];
}

export interface ImportResult {
  total: number;
  successful: number;
  skipped: number;
  records: CRMRecord[];
  errors: string[];
}

export type ImportStep = "upload" | "preview" | "processing" | "results";
