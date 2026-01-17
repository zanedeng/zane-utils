/**
 * 创建一个新的 div 元素
 * 
 * 此函数是一个便捷的 DOM 元素创建工具，用于快速创建 HTMLDivElement 元素。
 * 它是对 `document.createElement('div')` 的简单封装，提供更简洁的语法和更好的可读性。
 * 适用于需要频繁创建 div 元素的场景，如构建动态 UI、生成模板结构等。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 创建一个新的 div 元素
 * const container = div();
 * container.id = 'main-container';
 * container.className = 'wrapper';
 * document.body.appendChild(container);
 * 
 * @example
 * // 链式操作创建复杂结构
 * const modal = div();
 * modal.appendChild(div());
 * modal.appendChild(div());
 * 
 * @returns {HTMLDivElement} 新创建的 div 元素
 * 
 * @see document.createElement - 原生 DOM 元素创建方法
 * @see createElement - 如果库中有通用元素创建函数
 */
export function div(): HTMLDivElement {
  // 调用原生的 document.createElement 方法创建 div 元素
  return document.createElement('div');
}