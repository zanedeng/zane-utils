import { isClient } from "./isBrowser";

/**
 * 检测当前运行环境是否为移动设备
 * 
 * 此函数通过检查用户代理字符串（User Agent）来判断当前是否运行在移动设备上。
 * 检测范围包括 Android、iOS、BlackBerry、Windows Phone 等主流移动设备平台。
 * 注意：此检测依赖于浏览器环境，因此在服务器端（SSR）或非浏览器环境中会返回 false。
 * 
 * 用户代理检测存在局限性，可能被伪造或修改，因此建议仅在展示层使用此检测。
 * 对于关键业务逻辑，应使用特性检测（feature detection）而非用户代理检测。
 * 
 * @category Environment
 * @since 1.0.0
 * 
 * @example
 * // 移动端特定的样式或功能
 * if (isMobile()) {
 *   // 启用移动端优化
 *   enableMobileOptimization();
 * }
 * 
 * @example
 * // 响应式组件渲染
 * const MyComponent = () => {
 *   return isMobile() ? <MobileView /> : <DesktopView />;
 * };
 * 
 * @returns {boolean} 如果当前运行环境是移动设备则返回 true，否则返回 false
 * 
 * @see isClient - 客户端环境检测，isMobile 的依赖函数
 * @see isAndroid - Android 设备检测函数
 * @see isIOS - iOS 设备检测函数
 */
export const isMobile = (): boolean =>
  // 1. 首先确保在客户端环境下运行（避免服务器端报错）
  // 2. 使用正则表达式检测用户代理字符串中是否包含主流移动设备标识符
  // 检测范围包括：Android、iOS(iPhone/iPad/iPod)、BlackBerry、Windows Phone(IEMobile)等
  isClient && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);