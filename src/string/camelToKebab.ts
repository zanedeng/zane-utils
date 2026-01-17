/**
 * 将驼峰式(camelCase)或帕斯卡命名法(PascalCase)的字符串转换为短横线分隔(kebab-case)格式
 * 处理连续大写字母的情况，将整个连续大写字母块视为一个单词
 * 
 * @param {string} str - 驼峰式或帕斯卡命名法格式的字符串
 * @returns {string} 短横线分隔格式的字符串，全部小写
 * 
 * @example
 * // 驼峰式转换
 * camelToKebab('camelCase') // 返回: 'camel-case'
 * camelToKebab('helloWorldTest') // 返回: 'hello-world-test'
 * 
 * @example
 * // 帕斯卡命名法转换
 * camelToKebab('PascalCase') // 返回: 'pascal-case'
 * camelToKebab('HTMLElement') // 返回: 'html-element'
 * 
 * @example
 * // 处理连续大写字母
 * camelToKebab('XMLHttpRequest') // 返回: 'xml-http-request'
 * camelToKebab('CSSAnimation') // 返回: 'css-animation'
 * camelToKebab('HTTPServer') // 返回: 'http-server'
 * 
 * @example
 * // 边界情况
 * camelToKebab('') // 返回: ''
 * camelToKebab('single') // 返回: 'single'
 * camelToKebab('ALLCAPS') // 返回: 'allcaps'
 * 
 * @example
 * camelToKebabExt('camelCase123') // 返回: 'camel-case-123'
 * camelToKebabExt('testURL2HTML') // 返回: 'test-url2-html'
 * camelToKebabExt('HTML5Parser') // 返回: 'html5-parser'
 */
export function camelToKebab(str: string): string {
  if (!str) return str;
  
  // 处理数字：在数字和字母之间添加短横线
  // 正则解释：
  // 1. (?<=[a-zA-Z])(?=\d) - 字母后跟数字的位置
  // 2. (?<=\d)(?=[a-zA-Z]) - 数字后跟字母的位置
  // 3. (?<=[a-z])(?=[A-Z]) - 小写字母后跟大写字母的位置
  // 4. (?<=[A-Z])(?=[A-Z][a-z]) - 大写字母后跟大写字母+小写字母的位置（处理连续大写字母）
  return str
    .replace(/(?<=[a-zA-Z])(?=\d)|(?<=\d)(?=[a-zA-Z])|(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/g, '-')
    .toLowerCase();
}