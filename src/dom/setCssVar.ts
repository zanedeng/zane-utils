/**
 * 设置CSS自定义属性（CSS变量）的值
 * 用于在指定的DOM元素上设置或更新CSS变量，常用于主题切换或动态样式
 * 
 * @param {string} prop - CSS变量名称，必须以"--"开头（例如："--primary-color"）
 * @param {any} val - CSS变量的值，可以是任何有效的CSS值（如颜色、尺寸、数字等）
 * @param {HTMLElement} [dom=document.documentElement] - 要设置CSS变量的DOM元素，默认为文档根元素（html元素）
 * @returns {void}
 * 
 * @example
 * // 在根元素上设置主色调
 * setCssVar('--primary-color', '#ff0000')
 * 
 * @example
 * // 在特定元素上设置CSS变量
 * setCssVar('--custom-size', '20px', document.getElementById('myElement'))
 */
export function setCssVar(
  prop: string,
  val: any,
  dom = document.documentElement
) {
  // 使用DOM元素的style.setProperty方法来设置CSS变量
  // 这是操作CSS变量的标准API，兼容现代浏览器
  // 参数说明：
  //   prop: CSS变量名，会直接设置到元素的style属性中
  //   val: CSS变量的值，可以是字符串、数字等，会被转换为字符串
  dom.style.setProperty(prop, val)
}