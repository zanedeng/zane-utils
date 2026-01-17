import { isClient } from "./isBrowser";

let androidCache: boolean | null = null;

/**
 * 检测当前运行环境是否为 Android 操作系统
 * 
 * 此函数通过检查用户代理字符串（User Agent）来判断当前是否运行在 Android 设备上。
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
 * if (isAndroid()) {
 *   document.body.classList.add('android-platform');
 * }
 * 
 * @example
 * // 平台特定的功能适配
 * if (isAndroid()) {
 *   // 应用 Android 特定的修复或优化
 *   fixAndroidKeyboardIssue();
 * }
 * 
 * @returns {boolean} 如果当前运行环境是 Android 操作系统则返回 true，否则返回 false
 * 
 * @see isClient - 客户端环境检测，isAndroid 的依赖函数
 * @see isIOS - iOS 设备检测函数
 * @see isMobile - 移动设备检测函数
 */
export const isAndroid = (): boolean => {
  // 1. 首先确保在客户端环境下运行（避免服务器端报错）
  if (!isClient) return false;
  if (androidCache === null) {
  // 2. 使用正则表达式检测用户代理字符串中是否包含 "android"（不区分大小写）
    androidCache = /android/i.test(window.navigator.userAgent);
  }
  return androidCache;
}