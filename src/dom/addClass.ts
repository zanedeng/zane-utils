import { hasClass } from "./hasClass"

/**
 * 向元素添加一个或多个 CSS 类名
 * 
 * 此函数用于向指定的 DOM 元素添加一个或多个 CSS 类名，支持通过空格分隔的多个类名。
 * 函数会检查元素是否已经拥有要添加的类名，避免重复添加。
 * 
 * 注意：此函数会自动处理浏览器兼容性问题。如果浏览器支持 classList API，
 * 则使用 classList.add() 方法；否则回退到使用 className 属性。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 添加单个类名
 * const element = document.getElementById('myElement');
 * addClass(element, 'active');
 * 
 * @example
 * // 添加多个类名
 * addClass(element, 'btn btn-primary disabled');
 * 
 * @example
 * // 安全处理空元素
 * addClass(null, 'some-class'); // 不会报错，直接返回
 * 
 * @param {Element} el - 要添加类名的 DOM 元素
 * @param {string} cls - 要添加的类名字符串，多个类名用空格分隔
 * @returns {void}
 * 
 * @see removeClass - 移除类名的函数
 * @see toggleClass - 切换类名的函数
 * @see hasClass - 检查类名是否存在的函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/classList
 */
export function addClass(el: Element, cls: string) {
  // 1. 安全检查：如果元素不存在，直接返回，避免后续操作报错
  if (!el) return
  
  // 2. 获取当前元素的类名字符串
  let curClass = el.className
  
  // 3. 将传入的类名字符串按空格分割成数组，支持多个类名
  const classes = (cls || '').split(' ')

  // 4. 遍历所有要添加的类名
  for (let i = 0, j = classes.length; i < j; i++) {
    const clsName = classes[i]
    
    // 跳过空类名（比如连续空格的情况）
    if (!clsName) continue

    // 5. 如果浏览器支持 classList API，使用更现代的 API
    if (el.classList) {
      el.classList.add(clsName)
    } 
    // 6. 如果不支持 classList，回退到使用 className 属性
    else if (!hasClass(el, clsName)) {
      // 检查是否已存在该类名，避免重复添加
      curClass += ` ${clsName}`
    }
  }
  
  // 7. 如果不支持 classList，更新元素的 className 属性
  if (!el.classList) {
    el.className = curClass
  }
}