import { trim } from "../string/trim"
import { hasClass } from "./hasClass"

/**
 * 移除元素的一个或多个CSS类名
 * 支持同时移除多个类名（空格分隔），并兼容不支持classList API的旧浏览器
 * 
 * @param {Element} el - 要移除类名的DOM元素
 * @param {string} cls - 要移除的类名字符串，多个类名用空格分隔
 * @returns {void}
 * 
 * @example
 * // 移除单个类名
 * removeClass(element, 'active')
 * 
 * @example
 * // 移除多个类名
 * removeClass(element, 'active highlighted')
 * 
 * @see hasClass - 用于检查类名是否存在（假设存在的辅助函数）
 * @see trim - 用于去除字符串两端空格（假设存在的辅助函数）
 */
export function removeClass(el: Element, cls: string) {
  // 防御性编程：检查元素和类名字符串是否有效
  if (!el || !cls) return

  // 将传入的类名字符串按空格分割成数组，支持同时处理多个类名
  const classes = cls.split(' ')
  
  // 在元素当前类名的前后添加空格，便于后续进行字符串匹配和替换
  // 例如："class1 class2" 变为 " class1 class2 "，这样可以准确匹配到单独的类名
  let curClass = ` ${el.className} `

  // 遍历所有要移除的类名
  for (let i = 0, j = classes.length; i < j; i++) {
    const clsName = classes[i]
    // 跳过空字符串（多个连续空格分割会产生空字符串）
    if (!clsName) continue

    // 如果浏览器支持classList API（现代浏览器）
    if (el.classList) {
      // 直接使用classList.remove方法移除类名（最高效的方式）
      el.classList.remove(clsName)
    } else if (hasClass(el, clsName)) {
      // 对于不支持classList的旧浏览器（如IE9以下）
      // 检查元素是否包含该类名，如果包含则用字符串替换的方式移除
      // 注意：hasClass函数在此处被调用，但代码中未定义，假设它是外部辅助函数
      curClass = curClass.replace(` ${clsName} `, ' ')
    }
  }

  // 如果不支持classList API（旧浏览器），需要手动更新元素的className属性
  if (!el.classList) {
    // 使用trim函数移除curClass两端的空格，并更新元素的className
    // 注意：trim函数在此处被调用，但代码中未定义，假设它是外部辅助函数
    el.className = trim(curClass)
  }
}