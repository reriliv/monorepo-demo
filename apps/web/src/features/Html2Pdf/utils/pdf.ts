import { jsPDF } from 'jspdf';
import { PDF } from '../constants';
import { fitSliceToPage, sliceToJpeg } from './canvas';

export interface ExportPagesInput {
  canvas: HTMLCanvasElement;
  slicesPx: number[];
  renderScale: number;
  onProgress?: (page: number) => void;
  signal?: { cancelled: boolean; };
}

/**
 * 将一整张大图按手动分页数组切成多页，组装成 PDF
 *
 * 体积优化要点：
 * - compress: true          → 内容流 FlateDecode 压缩
 * - putOnlyUsedFonts: true  → 只嵌入用到的字体
 * - floatPrecision: 2       → 坐标小数位从 16 砍到 2
 * - addImage 传 alias       → 同一张图只嵌入一次
 * - 切片走 JPEG             → 相比 PNG 体积减少 80%+
 */
export function exportPagesToPdf({
  canvas,
  slicesPx,
  renderScale,
  onProgress,
  signal,
}: ExportPagesInput): jsPDF {
  const pdf = new jsPDF({
    orientation: PDF.orientation,
    unit: PDF.unit,
    format: PDF.format,
    compress: true,
    putOnlyUsedFonts: true,
    floatPrecision: PDF.floatPrecision,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PDF.marginMm * 2;
  const contentHeight = pageHeight - PDF.marginMm * 2;
  const pxToMm = contentWidth / canvas.width;

  // 计算所有切片的 Canvas 像素高度（手动切片 + 尾页兜底）
  const cutHeights: number[] = [];
  let consumed = 0;

  for (const cssPx of slicesPx) {
    const h = Math.min(cssPx * renderScale, canvas.height - consumed);
    if (h <= 0) break;
    cutHeights.push(h);
    consumed += h;
  }

  // 手动切片用完但还有剩余内容 → 自动追加一页
  if (consumed < canvas.height) {
    cutHeights.push(canvas.height - consumed);
  }

  let pageIndex = 0;
  consumed = 0;

  for (let i = 0; i < cutHeights.length; i++) {
    if (signal?.cancelled) break;

    const sliceH = cutHeights[i];
    const { dataUrl, width } = sliceToJpeg(canvas, consumed, sliceH);
    const { w, h } = fitSliceToPage(width, sliceH, pxToMm, contentHeight);

    if (pageIndex > 0) pdf.addPage();

    // alias 传唯一标识，同一切片跨页复用时不重复嵌入
    pdf.addImage(
      dataUrl,
      'JPEG',
      PDF.marginMm,
      PDF.marginMm,
      w,
      h,
      `slice-${i}`,
      'SLOW',
    );

    consumed += sliceH;
    pageIndex++;
    onProgress?.(pageIndex);
  }

  pdf.setProperties({
    title: '节点导出.pdf',
    creator: 'HtmlToPdfExporter',
  });

  return pdf;
}
