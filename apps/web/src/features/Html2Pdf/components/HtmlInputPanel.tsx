import { useId } from 'react';
import '../html2pdf.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export function HtmlInputPanel({ value, onChange }: Props) {
  const id = useId();

  return (
    <div className='fieldGroup'>
      <label htmlFor={id} className='label'>
        输入 HTML 内容
      </label>
      <textarea
        id={id}
        className='textarea'
        rows={10}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
    </div>
  );
}
