/**
 * 获取元素内所有可聚焦（focusable）的子元素
 * 
 * 此函数使用 TreeWalker API 遍历指定元素内的所有子元素，并根据以下条件筛选出可聚焦的元素：
 * 1. 元素未被禁用（disabled 属性为 false）
 * 2. 元素未被隐藏（hidden 属性为 false）
 * 3. 元素不是隐藏类型的 input（type="hidden"）
 * 4. 元素的 tabIndex 大于等于 0，或者是当前获得焦点的元素
 * 
 * TreeWalker API 提供了高效的 DOM 树遍历能力，比递归查询性能更好，特别是在处理大型 DOM 树时。
 * 返回的元素数组按 DOM 顺序排列，符合正常的 Tab 键导航顺序。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 获取模态框内所有可聚焦元素
 * const modal = document.getElementById('modal');
 * const focusableElements = obtainAllFocusableElements(modal);
 * console.log(`模态框内有 ${focusableElements.length} 个可聚焦元素`);
 * 
 * @example
 * // 实现焦点陷阱（focus trap）
 * const trapFocus = (container: HTMLElement) => {
 *   const focusable = obtainAllFocusableElements(container);
 *   const first = focusable[0];
 *   const last = focusable[focusable.length - 1];
 *   
 *   container.addEventListener('keydown', (e) => {
 *     if (e.key === 'Tab') {
 *       if (e.shiftKey && document.activeElement === first) {
 *         e.preventDefault();
 *         last.focus();
 *       } else if (!e.shiftKey && document.activeElement === last) {
 *         e.preventDefault();
 *         first.focus();
 *       }
 *     }
 *   });
 * };
 * 
 * @param {HTMLElement} element - 要遍历的根元素
 * @returns {HTMLElement[]} 所有可聚焦的子元素数组，按 DOM 顺序排列
 * 
 * @see createTreeWalker - TreeWalker API 创建方法
 * @see isFocusable - 判断单个元素是否可聚焦的函数
 * @see NodeFilter - TreeWalker 的节点过滤器
 * @see https://developer.mozilla.org/en-US/docs/Web/API/TreeWalker
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/createTreeWalker
 */
export const obtainAllFocusableElements = (
  element: HTMLElement,
): HTMLElement[] => {
  // 存储可聚焦元素的数组
  const nodes: HTMLElement[] = [];
  
  // 创建 TreeWalker 遍历器，配置为只遍历元素节点
  const walker = document.createTreeWalker(
    element,                // 遍历的根节点
    NodeFilter.SHOW_ELEMENT, // 只显示元素节点
    {
      // acceptNode 回调函数，决定是否接受当前节点
      acceptNode: (
        node: Element & {
          disabled: boolean;
          hidden: boolean;
          tabIndex: number;
          type: string;
        },
      ) => {
        // 检查是否为隐藏类型的 input 元素
        const isHiddenInput = node.tagName === 'INPUT' && node.type === 'hidden';
        
        // 排除条件：禁用、隐藏、或隐藏类型的 input
        if (node.disabled || node.hidden || isHiddenInput) {
          return NodeFilter.FILTER_SKIP; // 跳过该节点及其所有子节点
        }
        
        // 接受条件：tabIndex >= 0 或是当前获得焦点的元素
        // 注意：tabIndex >= 0 表示元素可通过 Tab 键导航聚焦
        // 即使 tabIndex 为 0（默认值），只要不是负值，就视为可聚焦
        return node.tabIndex >= 0 || node === document.activeElement
          ? NodeFilter.FILTER_ACCEPT  // 接受该节点
          : NodeFilter.FILTER_SKIP;   // 跳过该节点
      },
    },
  );

  // 遍历所有被接受的节点
  while (walker.nextNode()) {
    // 将当前节点添加到结果数组中
    nodes.push(walker.currentNode as HTMLElement);
  }

  // 返回可聚焦元素数组
  return nodes;
};