import { useCallback, useRef, useState } from 'react';
import type { StatusType } from '../types';

/**
 * 状态管理 hook
 * 提供 setLoading / setSuccess / setError 便捷方法
 * 自动处理组件卸载后的状态更新保护
 */
export function useStatus(initialMessage = '', initialType: StatusType = '') {
  const [message, setMessage] = useState(initialMessage);
  const [type, setType] = useState<StatusType>(initialType);
  const mountedRef = useRef(true);

  const safeSet = useCallback((msg: string, t: StatusType) => {
    if (mountedRef.current) {
      setMessage(msg);
      setType(t);
    }
  }, []);

  const setLoading = useCallback(
    (msg = '⏳ 处理中...') => safeSet(msg, 'loading'),
    [safeSet],
  );
  const setSuccess = useCallback(
    (msg = '✅ 完成') => safeSet(msg, 'success'),
    [safeSet],
  );
  const setError = useCallback(
    (msg = '❌ 出错') => safeSet(msg, 'error'),
    [safeSet],
  );

  // 组件卸载时标记
  const cleanup = useCallback(() => {
    mountedRef.current = false;
  }, []);

  return { message, type, setLoading, setSuccess, setError, cleanup };
}
