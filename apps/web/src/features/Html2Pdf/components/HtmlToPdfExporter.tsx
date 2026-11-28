import { useCallback, useState } from 'react';
import { DEFAULT_HTML, DEFAULT_SLICES } from '../constants';
import { useHtmlPreview } from '../hooks/useHtmlPreview';
import { usePdfExport } from '../hooks/usePdfExport';
import { HtmlInputPanel } from './HtmlInputPanel';
import { SliceConfigPanel } from './SliceConfigPanel';
import { ActionBar } from './ActionBar';
import { PreviewPanel } from './PreviewPanel';
import '../app.e2e93592.378c0f7425b03b661d89.css';
import '../ResumePreview.94dc2367.87aa449c39846e6cc5b0.css';
import '../html2pdf.css';

export function HtmlToPdfExporter() {
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [slicesRaw, setSlicesRaw] = useState(DEFAULT_SLICES.join(', '));

  const { hostRef, target, totalHeight } = useHtmlPreview(html);
  const getNode = useCallback(() => target, [target]);
  const { exportPdf, status } = usePdfExport(getNode, slicesRaw);

  return (
    <div className='container'>
      <h2 className='title'>📄 HTML 节点转 PDF（手动分页）</h2>

      <div className='card'>
        <HtmlInputPanel value={html} onChange={setHtml} />
        <SliceConfigPanel
          value={slicesRaw}
          onChange={setSlicesRaw}
          totalHeight={totalHeight}
        />
        <ActionBar
          onExport={() => void exportPdf()}
          onPreview={() => {
            // preview 已在 useHtmlPreview 中随 html 变化自动执行
            // 此处仅为手动触发重新渲染
            setHtml((prev) => prev);
          }}
          status={status}
          totalHeight={totalHeight}
          pageCount={0}
        />
      </div>

      <div className='card'>
        <h3 className='cardTitle'>预览区域（将导出此区域）</h3>
        <PreviewPanel hostRef={hostRef} />
      </div>
    </div>
  );
}
