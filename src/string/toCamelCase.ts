/**
 * 将连字符分隔的字符串转换为驼峰命名
 * 主要用于将CSS属性名（如"font-size"）转换为JavaScript样式对象属性名（如"fontSize"）
 * 
 * @param {string} str - 需要转换的连字符分隔字符串
 * @returns {string} 转换后的驼峰命名字符串
 * 
 * @example
 * // 基本转换
 * toCamelCase('font-size') // 返回: 'fontSize'
 * 
 * @example
 * // 多个连字符
 * toCamelCase('border-top-left-radius') // 返回: 'borderTopLeftRadius'
 * 
 * @example
 * // 处理混合大小写（只转换连字符后的字母）
 * toCamelCase('background-color') // 返回: 'backgroundColor'
 * toCamelCase('Webkit-Transform') // 返回: 'WebkitTransform' (注意：W保持大写)
 * 
 * @example
 * // 无连字符字符串
 * toCamelCase('color') // 返回: 'color'
 */
export function toCamelCase(str: string): string {
  // 使用String.prototype.replaceAll方法替换所有匹配的模式
  // 正则表达式说明：
  //   /-([a-z])/g 匹配所有连字符后跟一个小写字母的模式
  //     - 连字符"-"
  //     ([a-z]) 捕获组：匹配一个小写字母a-z
  //     g 标志：全局匹配（匹配所有出现，而不仅仅是第一个）
  // 替换函数接收两个参数：
  //   第一个参数_：匹配到的完整字符串（这里未使用，用下划线表示）
  //   第二个参数letter：捕获组中的小写字母
  // 替换函数返回该字母的大写形式，从而实现驼峰命名转换
  return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}