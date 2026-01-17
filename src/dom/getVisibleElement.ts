import { isHiddenElement } from "./isHiddenElement";

/**
 * 从一组元素中查找第一个可见的元素
 * 
 * 此函数遍历给定的 HTML 元素数组，返回第一个在指定容器内可见的元素。
 * 它使用 `isHidden` 函数来判断元素是否被隐藏，一旦找到第一个可见元素就立即返回。
 * 如果所有元素都不可见，则返回 null。
 * 
 * 这在需要从多个可能隐藏的元素中选择一个进行显示或交互的场景中非常有用，
 * 例如标签页切换、轮播图、下拉菜单等。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 从多个可能的标签页中查找第一个可见的标签页
 * const tabElements = [
 *   document.getElementById('tab1'),
 *   document.getElementById('tab2'),
 *   document.getElementById('tab3')
 * ];
 * const visibleTab = getVisibleElement(tabElements, document.body);
 * if (visibleTab) {
 *   console.log('当前可见的标签页:', visibleTab.id);
 * }
 * 
 * @example
 * // 在轮播图中查找当前可见的幻灯片
 * const slides = Array.from(document.querySelectorAll('.slide'));
 * const visibleSlide = getVisibleElement(slides, slidesContainer);
 * 
 * @param {HTMLElement[]} elements - 要检查的元素数组
 * @param {HTMLElement} container - 参考容器，用于判断元素的可见性上下文
 * @returns {HTMLElement | null} 第一个可见的元素，如果都不可见则返回 null
 * 
 * @see isHidden - 判断元素是否隐藏的辅助函数
 * @see findAllLegitChildren - 查找所有合法子节点的函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetParent - 判断元素可见性的方法
 */
export const getVisibleElement = (
  elements: HTMLElement[],
  container: HTMLElement,
) => {
  // 遍历元素数组，使用 for...of 循环便于提前退出
  for (const element of elements) {
    // 使用 isHiddenElement 函数检查元素在给定容器内是否可见
    // 一旦找到第一个可见元素，立即返回，提高性能
    if (!isHiddenElement(element, container)) return element;
  }
  
  // 如果循环结束都没有找到可见元素，返回 null
  return null;
};