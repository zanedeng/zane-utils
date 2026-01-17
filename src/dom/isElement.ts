import { isType } from "../is/isType";

/**
 * 检测值是否为 DOM 元素或文档片段
 * 
 * 此函数用于检查给定的值是否为 DOM 元素（Element）或文档片段（DocumentFragment）。
 * 它使用 `isType` 辅助函数进行类型检测，检查值是否为 'Element' 或 'Fragment' 类型。
 * 
 * 注意：此函数检测的是浏览器环境中的 DOM 节点类型，不适用于检测 HTML 元素的具体类型
 * （如 div、span 等）。如果需要检测具体类型的元素，请使用更专门的检测函数。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检测 DOM 元素
 * const element = document.getElementById('myElement');
 * console.log(isElement(element)); // true
 * 
 * @example
 * // 检测文档片段
 * const fragment = document.createDocumentFragment();
 * console.log(isElement(fragment)); // true
 * 
 * @example
 * // 检测非 DOM 元素
 * console.log(isElement({})); // false
 * console.log(isElement('text')); // false
 * console.log(isElement(null)); // false
 * 
 * @param {unknown} value - 需要检测的值
 * @returns {value is DocumentFragment | Element} 如果值是 DOM 元素或文档片段则返回 true，否则返回 false
 * 
 * @see isHTMLElement - 检测是否为 HTML 元素的函数
 * @see isType - 类型检测辅助函数
 * @see Element - DOM 元素接口
 * @see DocumentFragment - 文档片段接口
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element
 * @see https://developer.mozilla.org/en-US/docs/Web/API/DocumentFragment
 */
export function isElement(value: unknown): value is DocumentFragment | Element {
  // 使用 isType 函数检查值是否为 'Element' 或 'Fragment' 类型
  return isType(value, ['Element', 'Fragment']);
}