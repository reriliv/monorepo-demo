export const PDF = {
  format: 'a4' as const,
  orientation: 'p' as const,
  unit: 'mm' as const,
  marginMm: 10,
  renderScale: 2,
  jpegQuality: 0.72,
  floatPrecision: 2,
} as const;

export const DEFAULT_HTML = `<div style="padding:20px;font-family:Arial;background:#fff">
  <h1 style="color:#333;margin-top:0">测试报告</h1>
  <p>这是第一页内容。</p>
  <div style="height:800px;background:linear-gradient(#fff,#eee)">区块 A（800px）</div>
  <p>这是分页附近的内容。</p>
  <div style="height:900px;background:linear-gradient(#eee,#ddd)">区块 B（900px）</div>
  <div style="height:700px;background:linear-gradient(#ddd,#ccc)">区块 C（700px）</div>
</div>`;

export const DEFAULT_SLICES = [800, 900, 700];

export const STATUS = {
  IDLE: '',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;
