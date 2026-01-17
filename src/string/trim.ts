/**
 * 去除字符串两端的空白字符和BOM字符
 * 此函数会移除字符串开头和结尾的空格、制表符、换行符以及Unicode BOM字符
 * 
 * @param {string} str - 需要处理的原始字符串
 * @returns {string} 处理后的字符串，如果输入为空则返回空字符串
 * 
 * @example
 * // 返回 "hello world"
 * trim('  hello world  ')
 * 
 * @example
 * // 返回 "example"
 * trim('\uFEFFexample\uFEFF')
 * 
 * @example
 * // 返回空字符串
 * trim(null)
 * trim(undefined)
 * trim('')
 */
export function trim(str: string) {
  // 安全处理：如果str为null、undefined或空，则转换为空字符串，避免replace方法出错
  // 使用正则表达式匹配字符串开头或结尾的空白字符和BOM字符，并替换为空
  // 正则表达式说明：
  // ^[\s\uFEFF]+ - 匹配开头的一个或多个空白字符或BOM字符
  // [\s\uFEFF]+$ - 匹配结尾的一个或多个空白字符或BOM字符
  // 使用"|"表示或者，即匹配开头或结尾的字符
  // "g"标志表示全局匹配，但这里实际上只会匹配开头或结尾的部分
  return (str || '').replace(/^[\s\uFEFF]+|[\s\uFEFF]+$/g, '')
}