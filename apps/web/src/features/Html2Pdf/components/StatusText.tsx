import type { StatusType } from '../types';
import '../html2pdf.css';

interface Props {
  message: string;
  type: StatusType;
}

export function StatusText({ message, type }: Props) {
  if (!message) return null;

  const classMap: Record<StatusType, string> = {
    loading: 'statusLoading',
    success: 'statusSuccess',
    error: 'statusError',
    '': '',
  };

  return (
    <span className={`status ${classMap[type] ?? ''}`}>
      {message}
    </span>
  );
}
