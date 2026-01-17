import { isType } from "../is/isType";

/**
 * 检测值是否为 NodeList 对象
 * 
 * 此函数用于检查给定的值是否为 NodeList 类型的实例。
 * NodeList 对象是 DOM 节点的集合，通常由以下方法返回：
 * - document.querySelectorAll()
 * - Node.childNodes
 * - document.getElementsByTagName()（返回的是 HTMLCollection，但原理类似）
 * 
 * NodeList 可能是动态的（live）或静态的（static），具体取决于获取方式。
 * 例如，Node.childNodes 返回的是动态集合，而 document.querySelectorAll() 返回的是静态集合。
 * 
 * 注意：此函数依赖于 `isType` 函数进行类型检测，检测的是内部类型字符串是否为 '[object NodeList]'。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检测 NodeList
 * const nodeList = document.querySelectorAll('div');
 * console.log(isNodeList(nodeList)); // true
 * 
 * @example
 * // 检测 childNodes
 * const childNodes = document.body.childNodes;
 * console.log(isNodeList(childNodes)); // true
 * 
 * @example
 * // 检测非 NodeList 值
 * console.log(isNodeList([])); // false
 * console.log(isNodeList({})); // false
 * console.log(isNodeList('node list')); // false
 * 
 * @param {unknown} value - 需要检测的值
 * @returns {value is NodeList} 如果值是 NodeList 对象则返回 true，否则返回 false
 * 
 * @see isType - 基础类型检测函数
 * @see isHTMLCollection - HTMLCollection 检测函数（可选）
 * @see NodeList - NodeList 接口文档
 * @see https://developer.mozilla.org/en-US/docs/Web/API/NodeList
 */
export function isNodeList(value: unknown): value is NodeList {
  // 使用 isType 函数检测值的内部类型字符串是否为 '[object NodeList]'
  return isType(value, 'NodeList');
}