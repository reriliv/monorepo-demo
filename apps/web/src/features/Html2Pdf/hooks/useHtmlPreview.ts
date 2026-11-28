import { useCallback, useEffect, useRef, useState } from 'react';
import { waitForImages } from '../utils/waitForImages';

const SETTLE_MS = 350;

/**
 * 管理预览区的 HTML 渲染与图片加载
 *
 * @param html 用户输入的 HTML 字符串
 * @returns hostRef 绑定到预览 div，target 指向第一个子节点
 */
export function useHtmlPreview(html: string) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [totalHeight, setTotalHeight] = useState(0);

  const render = useCallback(async () => {
    const host = hostRef.current;
    if (!host) return null;

    // 注入 HTML
    host.innerHTML = html;

    // 等待布局稳定 + 图片加载
    await new Promise((r) => setTimeout(r, SETTLE_MS));
    await waitForImages(host);

    // 取第一个子节点作为导出目标
    const node = host.firstElementChild as HTMLElement | null;
    if (!node) {
      setTarget(null);
      setTotalHeight(0);
      return null;
    }

    setTarget(node);
    setTotalHeight(Math.ceil(node.getBoundingClientRect().height));
    return node;
  }, [html]);

  // html 变化时自动重绘
  useEffect(() => {
    void render();
  }, [render]);

  // 卸载时清理 DOM
  useEffect(() => {
    return () => {
      hostRef.current?.replaceChildren();
    };
  }, []);

  return { hostRef, target, totalHeight, render };
}
