/**
 * 获取当前网页的代表性图片URL
 * 此函数会按照优先级查找图片：首先查找Open Graph协议图片，其次查找页面中第一个img标签
 * 
 * @returns {string} 图片的URL字符串，如果未找到则返回空字符串
 * 
 * @example
 * // 返回Open Graph图片或页面第一张图片的URL
 * const imageUrl = getWebpageImageUrl()
 */
export const getWebpageImageUrl = () => {
  // 第一优先级：查找Open Graph协议定义的图片元数据
  // Open Graph协议是Facebook推出的网页元数据标准，被社交媒体广泛使用
  const metaImage = document.querySelector('meta[property="og:image"]')
  if (metaImage) {
    // 若找到，则返回其content属性作为图像URL
    // Open Graph图片通常是网站作者专门为社交媒体分享准备的优化图片
    return metaImage.getAttribute('content')
  }

  // 第二优先级：查找页面中第一个img元素
  // document.images返回文档中所有img元素的HTMLCollection
  const firstImage = document.images[0]
  if (firstImage) {
    // 若找到第一个img元素，则返回其src属性作为图像URL
    // 这通常作为回退方案，获取页面的主视觉图片
    return firstImage.src
  }

  // 如果以上两种情况均未找到图像URL，则返回空字符串
  // 这表示当前页面没有任何合适的代表性图片
  return ''
}