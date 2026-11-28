import { useId } from 'react';
import '../html2pdf.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
  totalHeight: number;
}

export function SliceConfigPanel({ value, onChange, totalHeight }: Props) {
  const id = useId();

  const estimatedPages = (() => {
    if (!totalHeight) return '-';
    const nums = value
      .split(/[,，\s]+/)
      .map(Number)
      .filter((n) => n > 0);
    if (nums.length === 0) return '-';
    let sum = 0;
    let pages = 0;
    for (const n of nums) {
      sum += n;
      pages++;
      if (sum >= totalHeight) break;
    }
    return `${pages} 页（总高 ${totalHeight}px）`;
  })();

  return (
    <div className='fieldGroup' style={{ marginTop: 12 }}>
      <label htmlFor={id} className='label'>
        手动分页高度（数组，单位：px）
      </label>
      <input
        id={id}
        type="text"
        className='input'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="例如：800, 900, 700"
      />
      <p className='info'>
        每项表示该页截取的高度（像素），按顺序对应第 1、2、3… 页。
        最后不足一页时自动截取剩余部分。预估：{estimatedPages}
      </p>
    </div>
  );
}
