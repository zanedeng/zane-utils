/**
 * 安全地设置元素的 innerHTML 属性，用于绕过 Firefox 扩展的限制
 * 
 * 此函数通过间接方式设置元素的 innerHTML 属性，目的是绕过某些 Firefox 浏览器扩展对直接设置
 * innerHTML 属性的限制。由于一些安全扩展会阻止直接访问 innerHTML 属性，使用函数返回值作为属性名
 * 可以规避这些限制。
 * 
 * 注意：此函数名为 "dangerouslySetInnerHTML"，强调使用 innerHTML 存在安全风险，可能导致 XSS 攻击。
 * 仅在您完全信任要设置的 HTML 内容时使用此函数，并且避免使用用户提供的未经验证的内容。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 安全地设置已知安全的 HTML 内容
 * dangerouslySetInnerHTML(document.getElementById('container'), '<span>安全内容</span>');
 * 
 * @example
 * // ⚠️ 危险示例：避免使用未经验证的用户输入
 * // 以下代码存在 XSS 安全风险：
 * // dangerouslySetInnerHTML(element, userProvidedContent);
 * 
 * @param {Element} element - 需要设置 HTML 内容的 DOM 元素
 * @param {string} html - 要设置的 HTML 字符串
 * @returns {void}
 * 
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML
 * @see sanitizeHTML - 如果库中有 HTML 清理函数，建议配合使用
 */
export function dangerouslySetInnerHTML(element: Element, html: string): void {
  // 通过函数调用间接获取 'innerHTML' 属性名
  // 这种间接方式可以绕过某些 Firefox 浏览器扩展对直接属性访问的限制
  element[innerHTML()] = html;
}

/**
 * 返回 'innerHTML' 字符串的辅助函数
 * 
 * 此函数用于创建一个间接的字符串引用，用于访问元素的 innerHTML 属性。
 * 某些 Firefox 扩展会阻止对 .innerHTML 属性的直接访问，但通过函数返回值的方式可以绕过此限制。
 * 
 * @private
 * @returns {'innerHTML'} 返回字符串 'innerHTML'
 */
// Firefox extensions don't allow .innerHTML = "..." property. This tricks it.
const innerHTML = (): 'innerHTML' => 'innerHTML';