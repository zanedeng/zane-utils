import { isHexColor } from "./isHexColor";

/**
 * 将十六进制颜色值转换为RGB格式字符串
 * 
 * @description 将十六进制颜色值（如#FFF或#FFFFFF）转换为RGB格式字符串（如"RGB(255,255,255)"）。
 * 支持3位缩写格式（#RGB）和6位完整格式（#RRGGBB）。如果输入不是有效的十六进制颜色，则返回原字符串的小写形式。
 * 
 * @param hex - 十六进制颜色字符串（如"#FFF"、"#FFFFFF"或"#abc123"）
 * @returns RGB格式字符串（如"RGB(255,255,255)"）或无效输入的原始字符串
 * 
 * @remarks
 * 转换过程：
 * 1. 将输入转换为小写以统一处理
 * 2. 验证是否为有效的十六进制颜色
 * 3. 如果是3位格式（#RGB），将其展开为6位格式（#RRGGBB）
 * 4. 将6位十六进制字符串拆分为R、G、B三个分量并转换为十进制
 * 5. 构建RGB格式字符串返回
 * 
 * @example
 * // 3位缩写格式转换
 * hexToRGB('#F00'); // "RGB(255,0,0)"
 * hexToRGB('#0F0'); // "RGB(0,255,0)"
 * hexToRGB('#00F'); // "RGB(0,0,255)"
 * 
 * @example
 * // 6位完整格式转换
 * hexToRGB('#FF0000'); // "RGB(255,0,0)"
 * hexToRGB('#00FF00'); // "RGB(0,255,0)"
 * hexToRGB('#0000FF'); // "RGB(0,0,255)"
 * 
 * @example
 * // 无效输入
 * hexToRGB('red'); // "red"（返回原字符串小写）
 * hexToRGB('#FF'); // "ff"（返回原字符串小写）
 * hexToRGB('#12345'); // "12345"（返回原字符串小写）
 * 
 * @note
 * 重要注意事项：
 * 1. 该函数依赖外部的isHexColor函数来验证十六进制颜色格式
 * 2. 对于3位格式，采用重复每位数字的方式展开（如#F00→#FF0000）
 * 3. 返回的RGB字符串格式为"RGB(r,g,b)"，注意是大写的"RGB"
 * 4. 无效输入会返回原字符串的小写形式，而不是抛出错误
 * 
 * @see {@link isHexColor} 验证十六进制颜色的辅助函数
 */
export function hexToRGB(hex: string) {
  // 将输入字符串转换为小写，便于统一处理
  let sHex = hex.toLowerCase();
  
  // 检查是否为有效的十六进制颜色值
  if (isHexColor(hex)) {
    // 处理3位缩写格式（如#rgb）
    if (sHex.length === 4) {
      let sColorNew = '#';
      // 从索引1开始（跳过#），对每个字符重复一次
      // 例如：#abc → #aabbcc
      for (let i = 1; i < 4; i += 1) {
        // 取出第i个字符并重复一次（如'a'→'aa'）
        sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1));
      }
      // 将3位格式更新为6位格式
      sHex = sColorNew;
    }
    
    // 存储RGB分量值的数组
    const sColorChange: number[] = [];
    
    // 处理6位十六进制格式（如#rrggbb）
    // 从索引1开始（跳过#），每次取2个字符
    for (let i = 1; i < 7; i += 2) {
      // 提取两个字符的十六进制子串
      const hexPair = sHex.slice(i, i + 2);
      // 使用0x前缀的方式解析十六进制字符串为十进制整数
      // 例如：'0xFF' → 255
      sColorChange.push(parseInt(`0x${hexPair}`));
    }
    
    // 构建RGB格式字符串，如"RGB(255,0,0)"
    return `RGB(${sColorChange.join(',')})`;
  }
  
  // 如果不是有效的十六进制颜色，返回原字符串的小写形式
  return sHex;
}
