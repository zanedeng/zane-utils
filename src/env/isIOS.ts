import { isClient } from "./isBrowser";

/**
 * 检测当前运行环境是否为 iOS 操作系统
 * 
 * 此函数通过检查用户代理字符串（User Agent）来判断当前是否运行在 iOS 设备上。
 * 检测范围包括 iPhone、iPad 和 iPod 设备。
 * 注意：此检测依赖于浏览器环境，因此在服务器端（SSR）或非浏览器环境中会返回 false。
 * 
 * 用户代理检测存在局限性，可能被伪造或修改，因此建议仅在展示层使用此检测。
 * 对于关键业务逻辑，应使用特性检测（feature detection）而非用户代理检测。
 * 
 * @category Environment
 * @since 1.0.0
 * 
 * @example
 * // 根据平台应用不同样式
 * if (isIOS()) {
 *   document.body.classList.add('ios-platform');
 * }
 * 
 * @example
 * // 平台特定的功能适配
 * if (isIOS()) {
 *   // 应用 iOS 特定的修复或优化
 *   fixIOSInputIssue();
 * }
 * 
 * @returns {boolean} 如果当前运行环境是 iOS 操作系统则返回 true，否则返回 false
 * 
 * @see isClient - 客户端环境检测，isIOS 的依赖函数
 * @see isAndroid - Android 设备检测函数
 * @see isMobile - 移动设备检测函数
 */
export const isIOS = (): boolean =>
  // 1. 首先确保在客户端环境下运行（避免服务器端报错）
  // 2. 使用正则表达式检测用户代理字符串中是否包含 iOS 设备标识符
  // 3. 排除 Microsoft Stream（避免某些 Windows 设备的误判）
  isClient && /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;