/**
 * 获取当前网页的标题
 * 按照优先级获取网页标题：HTML title元素 > Open Graph og:title元数据 > 默认文本
 * 
 * @returns {string} 网页标题字符串，如果未找到则返回"No Title"
 * 
 * @example
 * // 返回当前网页的标题
 * const pageTitle = getWebpageTitle()
 * console.log(pageTitle); // 输出："示例网页标题"
 */
export const getWebpageTitle = () => {
  // 第一优先级：查找head标签内的title元素，并获取其文本内容
  // 这是标准的HTML页面标题获取方式
  const titleElement = document.querySelector('head title')
  if (titleElement && titleElement.textContent) {
    return titleElement.textContent
  }
  
  // 第二优先级：查找Open Graph协议中的og:title元标签
  // 当标准title不存在时，使用社交媒体优化标题作为备选
  const ogTitleMeta = document.querySelector('meta[property="og:title"]')
  if (ogTitleMeta && ogTitleMeta.getAttribute('content')) {
    return ogTitleMeta.getAttribute('content')
  }
  
  // 默认值：当所有标题源都不存在时，返回"No Title"
  // 这确保了函数总有返回值，避免undefined的情况
  return 'No Title'
}