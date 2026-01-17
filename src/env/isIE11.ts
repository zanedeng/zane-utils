import { isClient } from "./isBrowser";

/**
 * 检测当前浏览器是否为 Internet Explorer 11 (IE11)
 * 
 * 此函数通过检测 IE11 特有的 `window.msCrypto` 属性来判断当前是否为 IE11 浏览器。
 * 注意：此检测依赖于浏览器环境，因此在服务器端（SSR）或非浏览器环境中会返回 false。
 * 
 * IE11 是 Internet Explorer 的最后一个版本，与其他现代浏览器在功能和兼容性上有显著差异。
 * 此检测对于需要为 IE11 应用特定兼容性修复的场景非常有用。
 * 
 * @category Environment
 * @since 1.0.0
 * 
 * @example
 * // 为 IE11 应用特定的兼容性修复
 * if (isIE11()) {
 *   // 应用 IE11 特定的 polyfill 或样式修复
 *   applyIE11Polyfills();
 *   document.body.classList.add('ie11');
 * }
 * 
 * @example
 * // 在非 IE11 浏览器中使用现代特性
 * if (!isIE11()) {
 *   // 使用现代浏览器支持的 API
 *   useModernWebAPIs();
 * }
 * 
 * @returns {boolean} 如果当前浏览器是 IE11 则返回 true，否则返回 false
 * 
 * @see isBrowser - 浏览器环境检测函数，isIE11 的依赖函数
 * @see isFirefox - Firefox 浏览器检测函数
 * @see isChrome - Chrome 浏览器检测函数
 * @see isEdge - Edge 浏览器检测函数
 */
export const isIE11 = (): boolean =>
  // 1. 首先检查是否在浏览器环境中运行（避免服务器端报错）
  // 2. 通过检测 IE11 特有的 msCrypto 属性来判断是否为 IE11
  // 3. 使用可选链操作符确保安全访问，然后转换为布尔值
  isClient ? !!(window as any)?.msCrypto : false;