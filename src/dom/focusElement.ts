import { isHTMLElement } from "../is/isHTMLElement";
import { isFocusable } from "./isFocusable";

/**
 * 安全地将焦点设置到元素上，处理不可聚焦元素的边缘情况
 * 
 * 此函数是一个健壮的焦点设置工具，能够处理各种边界情况：
 * 1. 如果元素本身不可聚焦（如div、span等），会临时设置tabindex="-1"使其可聚焦
 * 2. 支持FocusOptions参数，如控制焦点是否滚动到视图中
 * 3. 自动清理临时设置的tabindex属性，避免污染DOM
 * 4. 提供空安全检查，避免无效调用
 * 
 * 注意：临时设置tabindex="-1"可以使元素获得焦点但不可通过Tab键导航到。
 * 这在需要以编程方式聚焦非交互式元素时非常有用。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 聚焦一个可聚焦元素
 * focusElement(document.getElementById('input'));
 * 
 * @example
 * // 聚焦一个不可聚焦元素，带选项
 * focusElement(document.getElementById('modal'), { preventScroll: true });
 * 
 * @example
 * // 安全地处理空元素
 * focusElement(null); // 不会抛出错误
 * 
 * @param {HTMLElement | null | { focus: () => void }} el - 要聚焦的元素，支持HTMLElement或具有focus方法的对象
 * @param {FocusOptions} [options] - 焦点选项，如preventScroll等
 * @returns {void}
 * 
 * @see HTMLElement.focus - 原生的focus方法
 * @see isHTMLElement - 辅助函数，检测是否为HTMLElement
 * @see isFocusable - 辅助函数，检测元素是否可聚焦
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus
 */
export const focusElement = (
  el?: HTMLElement | null | { focus: () => void },
  options?: FocusOptions,
) => {
  // 1. 安全检查：确保元素存在且具有focus方法
  if (!el || !el.focus) return;
  
  // 用于标记是否需要清理临时添加的tabindex属性
  let cleanup: boolean = false;

  // 2. 处理不可聚焦的HTMLElement：如果元素是HTMLElement但不可聚焦且没有tabindex属性
  // 则临时设置tabindex="-1"使其可聚焦
  if (isHTMLElement(el) && !isFocusable(el) && !el.getAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
    cleanup = true; // 标记需要清理
  }

  // 3. 调用元素的focus方法，传入可选的FocusOptions
  el.focus(options);

  // 4. 清理阶段：如果是HTMLElement且之前添加了临时tabindex，则移除它
  // 避免污染DOM属性，保持元素原始状态
  if (isHTMLElement(el) && cleanup) {
    el.removeAttribute('tabindex');
  }
};