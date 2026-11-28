import type { RefObject } from 'react';
import '../html2pdf.css';

interface Props {
  hostRef: RefObject<HTMLDivElement | null>;
}

/**
 * 预览区域
 * dangerouslySetInnerHTML 仅在此组件中使用，且内容来自内部受控的 HTML 编辑器，
 * 非外部用户输入。如需接受用户输入，请先经 DOMPurify.sanitize() 过滤。
 */
export function PreviewPanel({ hostRef }: Props) {
  return (
    <div
      ref={hostRef}
      className='preview'
      /* eslint-disable-next-line react/no-danger -- 见上方注释 */
      dangerouslySetInnerHTML={{ __html: '' }}
    />
  );
}
