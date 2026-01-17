/**
 * 生成带有浏览器前缀的 CSS 属性对象，用于处理 CSS 属性兼容性
 * 
 * 此函数用于创建包含多个浏览器私有前缀的 CSS 属性对象，以支持不同浏览器中的 CSS 属性兼容性。
 * 它将原始属性名转换为驼峰命名，并生成带有常见浏览器引擎前缀的版本。
 * 
 * 支持的浏览器前缀：
 * - webkit: Chrome、Safari、新版 Edge
 * - Moz: Firefox
 * - ms: Internet Explorer、旧版 Edge
 * - OT: Opera
 * 
 * 注意：随着浏览器标准化进程，许多 CSS 属性已经不再需要前缀。此函数主要用于处理尚未完全标准化的新属性。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 生成 transform 属性的兼容性对象
 * const transformHack = hackCss('transform', 'rotate(45deg)');
 * // 返回：
 * // {
 * //   webkitTransform: 'rotate(45deg)',
 * //   MozTransform: 'rotate(45deg)',
 * //   msTransform: 'rotate(45deg)',
 * //   OTTransform: 'rotate(45deg)',
 * //   transform: 'rotate(45deg)'
 * // }
 * 
 * @example
 * // 在元素上应用带前缀的样式
 * function applyTransform(element: HTMLElement, value: string) {
 *   const styleObj = hackCss('transform', value);
 *   Object.assign(element.style, styleObj);
 * }
 * 
 * @example
 * // 在 React/Vue 中动态应用样式
 * const animationStyle = hackCss('animation', 'slideIn 1s');
 * // 然后可以将 animationStyle 对象应用于组件的样式
 * 
 * @param {string} attr - CSS 属性名（例如：'transform', 'transition'）
 * @param {string} value - CSS 属性值
 * @returns {Object} 包含原始属性和带浏览器前缀的属性的对象
 * 
 * @see addClass - 添加 CSS 类名的函数
 * @see setStyle - 设置内联样式的函数
 * @see https://developer.mozilla.org/en-US/docs/Glossary/Vendor_Prefix - 浏览器前缀文档
 */
export function hackCss(attr: string, value: string) {
  // 常见浏览器引擎前缀数组，用于生成带前缀的 CSS 属性名
  const prefix: string[] = ['webkit', 'Moz', 'ms', 'OT'] // 常见CSS引擎前缀数组
  
  // 将属性名首字母转大写，转换为驼峰命名法
  // 例如：transform -> Transform, transition-delay -> Transition-delay
  attr = attr.charAt(0).toUpperCase() + attr.slice(1) // 将属性名首字母转大写以符合CSS规范

  // 创建一个对象用来存储带前缀的属性和值
  const styleObj: any = {}
  
  // 遍历所有前缀，生成带前缀的属性名
  prefix.forEach((item) => {
    // 为每个前缀生成属性名并赋值
    // 例如：webkit + Transform = webkitTransform
    styleObj[`${item}${attr}`] = value // 给每个前缀加上属性名并赋值
  })

  // 返回包含所有属性名与值的对象，同时包含原始属性
  return {
    ...styleObj, // 展开所有带前缀的属性
    // 同时添加原始属性名及其值（小写形式）
    [attr.charAt(0).toLowerCase() + attr.slice(1)]: value,
  }
}