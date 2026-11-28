import { useCallback, useRef } from 'react';
import html2canvas from 'html2canvas';
import { PDF } from '../constants';
import { exportPagesToPdf } from '../utils/pdf';
import { parseSlices } from '../utils/parseSlices';
import { useStatus } from './useStatus';

/**
 * PDF 导出流程 hook
 * 封装截图 → 切片 → 组装 → save 全过程
 * 支持取消（组件卸载时自动中止）
 */
export function usePdfExport(
  getNode: () => HTMLElement | null,
  slicesRaw: string,
) {
  const { message, type, setLoading, setSuccess, setError, cleanup } =
    useStatus('✅ 准备就绪', 'success');
  const signalRef = useRef({ cancelled: false });

  const exportPdf = useCallback(async () => {
    const signal = signalRef.current;
    signal.cancelled = false;

    try {
      const node = getNode();
      if (!node) throw new Error('预览区还没有可导出的内容');

      const slices = parseSlices(slicesRaw);
      if (slices.length === 0) {
        throw new Error('请填写分页高度，例如：800, 900, 700');
      }

      setLoading('📸 正在截图...');

      // 等两帧确保布局稳定
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );

      const canvas = await html2canvas(node, {
        scale: PDF.renderScale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
      });

      if (!canvas.width || !canvas.height) {
        throw new Error('Canvas 生成失败，请检查 HTML 是否为空');
      }

      if (signal.cancelled) return;

      setLoading('📄 正在生成 PDF...');

      const pdf = exportPagesToPdf({
        canvas,
        slicesPx: slices,
        renderScale: PDF.renderScale,
        onProgress: (page) => {
          if (!signal.cancelled) {
            setLoading(`📄 正在生成第 ${page} 页...`);
          }
        },
        signal,
      });

      if (signal.cancelled) return;

      const pageCount = pdf.getNumberOfPages();
      pdf.save('节点导出.pdf');
      setSuccess(`✅ 导出成功，共 ${pageCount} 页`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`❌ ${msg}`);
    }
  }, [getNode, slicesRaw, setLoading, setSuccess, setError]);

  const cancel = useCallback(() => {
    signalRef.current.cancelled = true;
    cleanup();
  }, [cleanup]);

  return { exportPdf, cancel, status: { message, type } };
}
