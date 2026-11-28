/**
 * 解析用户输入的"800, 900, 700"字符串为数字数组
 * 支持中英文逗号、空格、换行分隔
 * 自动过滤非法值和负数，单页高度上限 maxPerPage 防止 A4 溢出
 */
export function parseSlices(raw: string, maxPerPage = 1500): number[] {
  if (!raw.trim()) return [];

  return raw
    .split(/[,，、\s\n\r]+/)
    .map((s) => Number.parseFloat(s))
    .filter((n) => Number.isFinite(n) && n > 0)
    .map((n) => Math.min(n, maxPerPage));
}

/** 把数字数组转回逗号分隔字符串，用于受控输入框显示 */
export function slicesToString(slices: number[]): string {
  return slices.join(', ');
}
