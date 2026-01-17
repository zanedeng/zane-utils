/**
 * 检测当前环境是否为客户端（浏览器）环境
 * 
 * 此函数通过检查全局对象 `window` 和 `document` 是否存在来判断当前代码是否运行在浏览器中。
 * 主要用于避免在服务器端渲染（SSR）或Node.js环境中执行浏览器特定的代码。
 * 
 * 注意：此检测仅检查基本客户端环境，不检查具体的浏览器API支持情况。
 * 对于更详细的环境检测，请使用专门的浏览器特性检测函数。
 * 
 * @category Environment
 * @since 1.0.0
 * 
 * @example
 * // 避免在服务器端执行浏览器API调用
 * if (isClient) {
 *   window.addEventListener('resize', handleResize);
 *   localStorage.setItem('key', 'value');
 * }
 * 
 * @example
 * // 条件导入浏览器特定模块
 * if (isClient) {
 *   const { initAnalytics } = await import('./analytics-client');
 *   initAnalytics();
 * }
 * 
 * @constant {boolean} isClient - 如果当前环境是客户端（浏览器）则为true，否则为false
 * 
 * @see isServer - 通常与isClient对应的服务器端检测函数
 */
export const isClient =
  typeof window !== 'undefined' && typeof document !== 'undefined';

export const isBrowser = isClient;