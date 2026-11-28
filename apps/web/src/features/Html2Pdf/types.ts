export type StatusType = 'loading' | 'success' | 'error' | '';

export interface StatusInfo {
  message: string;
  type: StatusType;
}

export interface ExportProgress {
  page: number;
  total: number;
}
