import { Button } from '../../../components/ui/Button';
import { StatusText } from './StatusText';
import type { StatusType } from '../types';
import '../html2pdf.css';

interface Props {
  onExport: () => void;
  onPreview: () => void;
  status: { message: string; type: StatusType; };
  totalHeight: number;
  pageCount: number;
}

export function ActionBar({ onExport, onPreview, status, totalHeight }: Props) {
  const isLoading = status.type === 'loading';

  return (
    <div className='actionBar'>
      <Button onClick={onExport} disabled={isLoading}>
        📥 导出为 PDF
      </Button>
      <Button variant="secondary" onClick={onPreview} disabled={isLoading}>
        🔍 预览分页位置
      </Button>
      <StatusText message={status.message} type={status.type} />

      {!isLoading && totalHeight > 0 && (
        <span className='hint'>
          总高度 {totalHeight}px
        </span>
      )}
    </div>
  );
}
