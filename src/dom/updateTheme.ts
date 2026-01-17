import { addClass } from "./addClass"
import { hasClass } from "./hasClass"
import { removeClass } from "./removeClass"

/**
 * 更新网站主题模式
 * 根据传入的模式切换亮色/暗色主题，通过设置HTML根元素的data-theme属性和CSS类名实现
 * 
 * @param {string|null} [mode='light'] - 主题模式：'dark' 表示暗色主题，其他值表示亮色主题，默认值为'light'
 * @returns {void}
 * 
 * @example
 * // 切换到暗色主题
 * updateTheme('dark')
 * 
 * @example
 * // 切换到亮色主题（默认）
 * updateTheme('light')
 * updateTheme()
 * 
 * @example
 * // 清除主题模式，恢复到亮色主题
 * updateTheme(null)
 */
export function updateTheme(mode: string | null = 'light') {
  // 获取HTML根元素，这是主题变量通常定义的地方
  const htmlRoot = document.documentElement
  
  // 安全处理：如果无法获取HTML根元素，则提前退出
  if (!htmlRoot) {
    return
  }
  
  // 检查当前根元素是否已包含暗色主题的类名
  const hasDarkClass = hasClass(htmlRoot, 'dark')
  
  // 根据传入的模式进行主题切换
  if (mode === 'dark') {
    // 设置data-theme属性为dark，便于通过CSS属性选择器应用主题样式
    htmlRoot.setAttribute('data-theme', 'dark')
    
    // 如果根元素还没有dark类名，则添加它
    if (!hasDarkClass) {
      addClass(htmlRoot, 'dark')
    }
  } else {
    // 默认情况：设置为亮色主题
    // 设置data-theme属性为light，确保主题切换完全
    htmlRoot.setAttribute('data-theme', 'light')
    
    // 如果根元素有dark类名，则移除它
    if (hasDarkClass) {
      removeClass(htmlRoot, 'dark')
    }
  }
}