/**
 * 查找元素中所有合法的子节点
 * 
 * 此函数用于过滤元素的子节点，只返回有实际内容或功能的节点。
 * 它会过滤掉空白文本节点、注释节点等不包含有效内容的节点类型，
 * 只保留元素节点、非空文本节点以及其他指定的节点类型。
 * 
 * 这对于 DOM 遍历、内容提取和节点操作非常有用，特别是在需要忽略空白字符
 * 和注释的情况下。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 查找所有合法子节点
 * const container = document.getElementById('container');
 * const children = findAllLegitChildren(container);
 * console.log(`有 ${children.length} 个有效子节点`);
 * 
 * @example
 * // 遍历有效子节点进行操作
 * findAllLegitChildren(list).forEach((child, index) => {
 *   if (child.nodeType === Node.ELEMENT_NODE) {
 *     (child as HTMLElement).setAttribute('data-index', index.toString());
 *   }
 * });
 * 
 * @param {HTMLElement} el - 要查找子节点的父元素
 * @returns {ChildNode[]} 过滤后的合法子节点数组
 * 
 * @see childNodes - 原生 DOM 属性，包含所有子节点
 * @see Node.nodeType - 节点类型常量
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Node/nodeType
 */
export function findAllLegitChildren(el: HTMLElement): ChildNode[] {
  // 将 NodeList 转换为数组，以便使用数组的 filter 方法
  return Array.from(el.childNodes).filter((child) => {
    // 1. 保留元素节点（例如 div、span、p 等标签）
    // 元素节点通常包含实际的结构和内容
    if (child.nodeType === Node.ELEMENT_NODE) {
      return true;
    }

    // 2. 处理文本节点：保留包含非空白字符的节点
    // 过滤掉仅包含空格、制表符、换行符等的空白文本节点
    if (child.nodeType === Node.TEXT_NODE) {
      // 检查文本内容，去除空白字符后是否还有内容
      return !!child.textContent?.trim().length;
    }

    // 3. 可选：保留其他需要支持的节点类型
    // CDATA 节点（XML/CDATA 节点）和文档片段节点
    // 这些节点在某些特定场景下可能需要保留
    if (
      child.nodeType === Node.CDATA_SECTION_NODE ||
      child.nodeType === Node.DOCUMENT_FRAGMENT_NODE
    ) {
      return true;
    }

    // 4. 过滤掉注释节点、文档类型节点、处理指令节点等
    // 这些节点通常不包含用户可见的内容或功能
    return false;
  });
}
