import { normalizeToArray } from "../array/normalizeToArray";

/**
 * 获取元素所属的文档对象（Document），支持更多边缘情况和安全处理
 * 
 * 此函数用于安全地获取一个或多个元素所属的文档对象。相比基础版本，它处理了更多边缘情况：
 * 1. 支持传入 null 或 undefined，返回 null
 * 2. 处理 Shadow DOM 中的元素
 * 3. 验证文档的完整性（检查 body 和 documentElement）
 * 4. 安全的回退机制，避免在非浏览器环境中报错
 * 
 * 这在处理动态内容、Shadow DOM、iframe 或模板元素时非常有用，特别是在需要安全处理
 * 可能不存在的元素或文档的场景中。
 * 
 * @category DOM
 * @since 1.1.0
 * 
 * @example
 * // 安全地获取单个元素的文档对象
 * const element = document.getElementById('myElement');
 * const doc = getOwnerDocument(element);
 * console.log(doc); // 文档对象
 * 
 * @example
 * // 处理可能为空的元素
 * const doc1 = getOwnerDocument(null); // null
 * const doc2 = getOwnerDocument(undefined); // null
 * 
 * @example
 * // 处理 Shadow DOM 中的元素
 * const shadowElement = shadowRoot.querySelector('.shadow-item');
 * const shadowDoc = getOwnerDocument(shadowElement); // 返回正确的文档对象
 * 
 * @param {Element | Element[] | null | undefined} elementOrElements - 单个元素、元素数组，或 null/undefined
 * @returns {Document | null} 元素所属的文档对象，如果无法确定则返回 null
 * 
 * @see ownerDocument - 元素的原生 ownerDocument 属性
 * @see normalizeToArray - 将输入规范化为数组的辅助函数
 * @see getRootNode - 获取元素的根节点，用于处理 Shadow DOM
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Node/ownerDocument
 */
export function getOwnerDocument(
  elementOrElements: Element | Element[] | null | undefined,
): Document | null {
  // 1. 安全检查：如果输入为空，直接返回 null
  if (!elementOrElements) {
    return null;
  }
  
  // 2. 使用 normalizeToArray 将输入规范化为数组，并取第一个元素
  const [element] = normalizeToArray(elementOrElements);
  
  // 3. 检查是否成功获取到元素
  if (!element) {
    return null;
  }
  
  // 4. 处理 ShadowRoot 的情况
  const ownerDoc = element.ownerDocument;
  
  // 5. 检查文档是否完整（有 body 和 documentElement）
  // 对于通过 <template> 创建的元素，ownerDocument 可能没有完整的文档结构
  if (ownerDoc?.body && ownerDoc.documentElement) {
    return ownerDoc;
  }
  
  // 6. 如果是 ShadowRoot 中的元素，获取其根节点
  // 使用 getRootNode() 可以获取元素所在的文档或 ShadowRoot
  const root = element.getRootNode();
  if (root instanceof Document) {
    return root;
  }
  
  // 7. 回退到全局 document（如果可用）
  // 在非浏览器环境（如 Node.js）中，document 可能未定义
  return typeof document !== 'undefined' ? document : null;
}