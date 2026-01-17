import { isClient } from "./isBrowser";

/**
 * 检测当前浏览器是否为 Firefox（火狐浏览器），可选检测最低版本
 * 
 * 此函数通过检查用户代理字符串（User Agent）来判断当前是否运行在 Firefox 浏览器中，
 * 并可选择性地检查是否达到指定最低版本。这对于需要特定版本浏览器功能的场景非常有用。
 * 注意：此检测依赖于浏览器环境，因此在服务器端（SSR）或非浏览器环境中会返回 false。
 * 
 * 用户代理检测存在局限性，可能被伪造或修改，因此建议仅在展示层或兼容性修复中使用此检测。
 * 对于关键业务逻辑，应使用特性检测（feature detection）而非用户代理检测。
 * 
 * @category Environment
 * @since 1.0.0
 * 
 * @example
 * // 检测是否为 Firefox 浏览器
 * if (isFirefox()) {
 *   console.log('运行在 Firefox 中');
 * }
 * 
 * @example
 * // 检测是否为 Firefox 60 及以上版本
 * if (isFirefox(60)) {
 *   // 使用 Firefox 60+ 支持的特性
 *   useModernFeatures();
 * }
 * 
 * @example
 * // 浏览器特定的样式修复
 * if (isFirefox()) {
 *   document.body.classList.add('firefox');
 * }
 * 
 * @param {number} [minVersion] - 可选，要求的最低版本号
 * @returns {boolean} 如果是 Firefox 浏览器（且达到指定版本）返回 true，否则返回 false
 * 
 * @see isClient - 客户端环境检测，isFirefox 的依赖函数
 * @see isChrome - Chrome 浏览器检测函数
 * @see isSafari - Safari 浏览器检测函数
 * @see isEdge - Edge 浏览器检测函数
 */
export const isFirefox = (minVersion?: number): boolean => {
  // 首先检查是否在客户端环境运行，避免服务器端报错
  if (!isClient) return false;
  
  // 从用户代理字符串中提取 Firefox 版本信息
  const ua = navigator.userAgent;
  const firefoxMatch = ua.match(/Firefox\/(\d+)/i);
  
  // 如果没有匹配到 Firefox 标识，直接返回 false
  if (!firefoxMatch) return false;
  
  // 如果没有指定最小版本号，只要检测到 Firefox 就返回 true
  if (minVersion === undefined) return true;
  
  // 提取版本号并转换为数字，然后与指定最小版本比较
  const version = parseInt(firefoxMatch[1], 10);
  return version >= minVersion;
};