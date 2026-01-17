import { toCamelCase } from "../string/toCamelCase";

/**
 * 解析CSS样式字符串并将其转换为样式对象
 * 将分号分隔的CSS样式字符串（如"color: red; font-size: 14px;"）解析为JavaScript对象格式
 * 
 * @param {string} styleString - CSS样式字符串，多个样式规则用分号分隔
 * @returns {Record<string, any>} 解析后的样式对象，CSS属性名转换为驼峰命名
 * 
 * @example
 * // 基本用法
 * parseStyleString('color: red; font-size: 14px;')
 * // 返回: { color: 'red', fontSize: '14px' }
 * 
 * @example
 * // 处理空字符串
 * parseStyleString('')
 * // 返回: {}
 * 
 * @example
 * // 处理值中包含冒号的情况
 * parseStyleString('background: url(http://example.com/image.png);')
 * // 返回: { background: 'url(http://example.com/image.png)' }
 * 
 * @see toCamelCase - 假设存在的辅助函数，用于将连字符分隔的CSS属性名转换为驼峰命名
 */
export function parseStyleString(styleString: string): Record<string, any> {
  // 初始化返回的样式对象
  const styleObject: Record<string, any> = {};

  // 输入验证：如果输入为空或空白字符串，直接返回空对象
  if (!styleString || styleString.trim() === '') {
    return styleObject;
  }

  // 步骤1：按分号分割样式规则
  // 使用分号作为分隔符，然后过滤掉空规则（可能由尾部分号或空规则产生）
  const rules = styleString.split(';').filter((rule) => rule.trim() !== '');

  // 步骤2：遍历每个规则并解析
  for (const rule of rules) {
    // 按第一个冒号分割属性和值（注意：值中可能包含冒号，如URL）
    // 使用展开运算符将分割后的部分收集到数组中
    const [property, ...valueParts] = rule.split(':');

    // 确保属性存在且值部分至少有一个元素
    if (property && valueParts.length > 0) {
      // 清理属性名两端的空白字符
      const propName = property.trim();
      
      // 将值的各部分重新连接起来（处理值中包含冒号的情况），并清理空白字符
      const propValue = valueParts.join(':').trim();

      // 再次确认属性名和值都不为空
      if (propName && propValue) {
        // 将CSS属性名转换为驼峰命名（例如：font-size -> fontSize）
        // 注意：toCamelCase函数在此处被调用，但代码中未定义，假设它是外部辅助函数
        const camelCaseProp = toCamelCase(propName);
        
        // 将解析后的属性添加到样式对象中
        styleObject[camelCaseProp] = propValue;
      }
    }
  }

  // 返回解析完成的样式对象
  return styleObject;
}