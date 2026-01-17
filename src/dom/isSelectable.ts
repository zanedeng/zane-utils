/**
 * 检测元素是否具有文本选择功能（即可调用 select() 方法）
 * 
 * 此函数用于检查给定的元素是否为 HTMLInputElement 并且具有 select 方法。
 * 主要适用于文本输入框（如 text、search、url、tel、password 等类型），
 * 这些输入框允许用户选择其内部的文本内容。
 * 
 * 注意：虽然 HTMLInputElement 的原型上通常有 select 方法，但某些类型的 input（如 button、checkbox 等）
 * 可能没有可用的 select 方法，或者在某些浏览器中可能不支持。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检测文本输入框是否可选择
 * const textInput = document.getElementById('textInput');
 * if (isSelectable(textInput)) {
 *   textInput.select(); // 安全地调用 select 方法
 * }
 * 
 * @example
 * // 自动选中搜索框的文本
 * const searchBox = document.querySelector('input[type="search"]');
 * if (isSelectable(searchBox)) {
 *   searchBox.select(); // 全选搜索框内容
 * }
 * 
 * @example
 * // 非可选中元素的检测
 * const button = document.querySelector('button');
 * console.log(isSelectable(button)); // false
 * 
 * @param {any} element - 需要检测的元素
 * @returns {element is HTMLInputElement & { select: () => void }} 
 *          如果元素是 HTMLInputElement 且具有 select 方法则返回 true，否则返回 false
 * 
 * @see HTMLInputElement - HTML 输入元素接口
 * @see HTMLTextAreaElement - 文本域元素也有 select 方法
 * @see select - 文本选择方法
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select
 */
export const isSelectable = (
  element: any,
): element is HTMLInputElement & { select: () => void } => {
  // 1. 检查元素是否为 HTMLInputElement 实例
  // 2. 检查元素是否具有 select 方法（'select' in element）
  // 这种双重检查确保元素是可选择文本的输入框
  return element instanceof HTMLInputElement && 'select' in element;
};