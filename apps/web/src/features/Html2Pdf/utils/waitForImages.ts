/**
 * 等待元素内所有图片加载完成
 * 加载失败的图片替换为占位 SVG
 */
export async function waitForImages(element: HTMLElement): Promise<void> {
  const images = Array.from(element.querySelectorAll('img'));
  if (images.length === 0) return;

  const promises = images.map((img) => {
    // 已经加载完成的跳过
    if (img.complete && img.naturalHeight > 0 && img.naturalWidth > 0) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      const timeoutId = setTimeout(() => {
        console.warn('图片加载超时:', img.src.slice(0, 60));
        resolve();
      }, 10000);

      img.onload = () => {
        clearTimeout(timeoutId);
        resolve();
      };

      img.onerror = () => {
        clearTimeout(timeoutId);
        console.warn('图片加载失败，使用占位图:', img.src.slice(0, 40));
        // 生成灰色占位 SVG
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200">
          <rect fill="#f0f0f0" width="100%" height="100%"/>
          <text x="50%" y="50%" font-family="Arial" font-size="20" fill="#999" text-anchor="middle" dy=".3em">图片加载失败</text>
        </svg>`;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        resolve();
      };
    });
  });

  await Promise.allSettled(promises);
}
