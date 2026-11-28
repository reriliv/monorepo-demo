import { PDF } from '../constants';

/**
 * 从整张大图上裁出指定区域的 JPEG dataURL
 * @param source  原始 canvas（html2canvas 结果）
 * @param fromY   裁切起始 Y 坐标（canvas 像素）
 * @param height  裁切高度（canvas 像素）
 * @returns       { dataUrl, width, height }
 *
 * 关键优化：直接输出 JPEG 而非 PNG，体积缩小 5～10 倍
 */
export function sliceToJpeg(
  source: HTMLCanvasElement,
  fromY: number,
  height: number,
): { dataUrl: string; width: number; height: number; } {
  const h = Math.ceil(height);
  const pageCanvas = document.createElement('canvas');
  pageCanvas.width = source.width;
  pageCanvas.height = h;

  const ctx = pageCanvas.getContext('2d');
  if (!ctx) throw new Error('无法获取 Canvas 2D 上下文');

  ctx.drawImage(source, 0, fromY, source.width, h, 0, 0, source.width, h);

  const dataUrl = pageCanvas.toDataURL('image/jpeg', PDF.jpegQuality);
  return { dataUrl, width: pageCanvas.width, height: h };
}

/**
 * 计算某一切片在 PDF 上的绘制尺寸（mm），保证不超出版心
 */
export function fitSliceToPage(
  sliceWidthPx: number,
  sliceHeightPx: number,
  pxToMm: number,
  pageContentHeightMm: number,
): { w: number; h: number; } {
  const drawHeight = sliceHeightPx * pxToMm;
  const finalHeight = Math.min(drawHeight, pageContentHeightMm);
  const finalWidth = (sliceWidthPx * finalHeight) / sliceHeightPx;
  return { w: finalWidth, h: finalHeight };
}
