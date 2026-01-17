import { getBoundingClientRect } from "./getBoundingClientRect"


/**
 * 视口偏移量结果接口
 * @interface ViewportOffsetResult
 */
export interface ViewportOffsetResult {
  /**
   * 元素左边缘距离视口左边缘的偏移量（单位：像素）
   * @member {number} left
   */
  left: number
  /**
   * 元素顶部边缘距离视口顶部的偏移量（单位：像素）
   * @member {number} top
   */
  top: number
  /**
   * 视口右边缘距离元素右边缘的偏移量（不包括 body 滚动区域，单位：像素）
   * @member {number} right
   */
  right: number
  /**
   * 视口底部边缘距离元素底部边缘的偏移量（不包括 body 滚动区域，单位：像素）
   * @member {number} bottom
   */
  bottom: number
  /**
   * 视口右边缘距离元素右边缘的偏移量（包括 body 滚动区域，单位：像素）
   * @member {number} rightIncludeBody
   */
  rightIncludeBody: number
  /**
   * 视口底部边缘距离元素底部边缘的偏移量（包括 body 滚动区域，单位：像素）
   * @member {number} bottomIncludeBody
   */
  bottomIncludeBody: number
}

/**
 * 获取元素相对于视口的偏移量信息
 * 计算元素在视口中的位置、尺寸以及到视口各边界的距离
 * 
 * @param {Element} element - 需要计算偏移量的DOM元素
 * @returns {ViewportOffsetResult} 返回包含元素位置、尺寸和边界距离的对象
 * @property {number} left - 元素左边界到视口左边的距离
 * @property {number} top - 元素上边界到视口顶部的距离
 * @property {number} right - 元素右边界到视口右边的距离
 * @property {number} bottom - 元素下边界到视口底部的距离
 * @property {number} rightIncludeBody - 元素左边界到视口右边的距离
 * @property {number} bottomIncludeBody - 元素上边界到视口底部的距离
 */
export function getViewportOffset(element: Element): ViewportOffsetResult {
  // 获取文档根元素（通常是html元素）
  const doc = document.documentElement
  
  // 获取相关滚动和client位置信息
  const docScrollLeft = doc.scrollLeft
  const docScrollTop = doc.scrollTop
  const docClientLeft = doc.clientLeft  // 文档左边框宽度（如果有滚动条等情况）
  const docClientTop = doc.clientTop    // 文档顶部边框宽度

  // 获取窗口滚动偏移（标准属性，优先使用）
  const pageXOffset = window.pageXOffset
  const pageYOffset = window.pageYOffset

  // 获取元素相对于视口的边界矩形信息
  const box = getBoundingClientRect(element)

  // 解构获取元素的边界和尺寸信息
  const {
    left: retLeft,
    top: rectTop,
    width: rectWidth,
    height: rectHeight,
  } = box as DOMRect

  // 计算有效的滚动偏移量，考虑文档边框的影响
  const scrollLeft = (pageXOffset || docScrollLeft) - (docClientLeft || 0)
  const scrollTop = (pageYOffset || docScrollTop) - (docClientTop || 0)

  // 计算元素相对于文档的绝对偏移量（考虑页面滚动）
  const offsetLeft = retLeft + pageXOffset
  const offsetTop = rectTop + pageYOffset

  // 计算元素相对于视口的偏移量（减去滚动偏移量）
  const left = offsetLeft - scrollLeft
  const top = offsetTop - scrollTop

  // 获取视口尺寸（可视区域的大小）
  const clientWidth = window.document.documentElement.clientWidth
  const clientHeight = window.document.documentElement.clientHeight

  // 计算元素相对于视口各边界的距离并返回结果
  return {
    left,  // 元素左边界到视口左边的距离
    top,   // 元素上边界到视口顶部的距离
    // 元素右边界到视口右边的距离
    right: clientWidth - rectWidth - left,
    // 元素下边界到视口底部的距离
    bottom: clientHeight - rectHeight - top,
    // 元素左边界到视口右边的距离（包含元素自身宽度）
    rightIncludeBody: clientWidth - left,
    // 元素上边界到视口底部的距离（包含元素自身高度）
    bottomIncludeBody: clientHeight - top,
  }
}