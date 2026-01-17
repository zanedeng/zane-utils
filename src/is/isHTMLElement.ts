/**
 * 检测值是否为 DOM Element 元素
 * 
 * 此函数用于检查给定的值是否为 DOM Element 实例，包括 HTML 元素（HTMLElement）、SVG 元素（SVGElement）等。
 * 它会先检查全局 Element 类是否存在，以避免在非浏览器环境（如 Node.js 服务器端）中报错。
 * 
 * 注意：此函数检测的是所有 Element 类型，而不仅仅是 HTMLElement。
 * 如果需要检测具体的元素类型，可以使用更具体的检测函数（如 isHTMLElement、isSVGElement）。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检测 DOM 元素
 * const element = document.getElementById('myElement');
 * if (isHTMLElement(element)) {
 *   // element 在这里被类型守卫为 Element 类型
 *   console.log(element.tagName);
 * }
 * 
 * @example
 * // 检测非 DOM 元素
 * isHTMLElement({}); // false
 * isHTMLElement(null); // false
 * isHTMLElement(undefined); // false
 * 
 * @example
 * // 服务器端安全使用
 * // 在 Node.js 中，Element 未定义，返回 false
 * // 避免 ReferenceError: Element is not defined
 * 
 * @param {unknown} e - 需要检测的值
 * @returns {e is Element} 如果值是 DOM Element 实例则返回 true，否则返回 false
 * 
 * @see HTMLElement - HTML 元素接口
 * @see SVGElement - SVG 元素接口
 * @see isClient - 客户端环境检测函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element
 */
export const isHTMLElement = (e: unknown): e is Element => {
  // 1. 检查全局 Element 类是否存在，避免在非浏览器环境中报错
  // 这在服务器端渲染（SSR）或 Node.js 环境中非常关键
  if (typeof Element === 'undefined') return false;
  
  // 2. 使用 instanceof 操作符检测是否为 Element 实例
  // 这会检测所有继承自 Element 的类型，包括 HTMLElement、SVGElement 等
  return e instanceof Element;
};