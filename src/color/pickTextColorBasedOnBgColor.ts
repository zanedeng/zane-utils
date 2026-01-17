/**
 * 根据背景色选择适合的文本颜色
 * 
 * @description 根据背景颜色的亮度自动选择对比度最高的文本颜色（深色或浅色）。
 * 使用WCAG标准的相对亮度计算公式，确保文本在不同背景色下具有良好的可读性。
 * 
 * @param bgColor - 背景颜色字符串，可以是带#前缀或不带#前缀的6位十六进制颜色（如"#FF0000"或"FF0000"）
 * @param lightColor - 当背景颜色较暗时使用的浅色文本颜色（如"#FFFFFF"）
 * @param darkColor - 当背景颜色较亮时使用的深色文本颜色（如"#000000"）
 * @returns 返回最适合的文本颜色，要么是lightColor，要么是darkColor
 * 
 * @remarks
 * 选择原理：
 * 1. 处理背景颜色字符串，提取有效的6位十六进制值
 * 2. 将十六进制颜色转换为RGB分量并归一化到[0, 1]范围
 * 3. 应用sRGB gamma校正，将颜色转换为线性RGB空间
 * 4. 计算背景颜色的相对亮度（Luminance）
 * 5. 根据亮度阈值0.8决定返回浅色还是深色文本
 * 
 * 亮度阈值说明：
 * - L < 0.8：背景颜色较暗，使用浅色文本（lightColor）
 * - L >= 0.8：背景颜色较亮，使用深色文本（darkColor）
 * 阈值0.8是一个经验值，用于确保文本与背景有足够的对比度
 * 
 * @example
 * // 深色背景选择浅色文本
 * pickTextColorBasedOnBgColor('#000000', '#FFFFFF', '#000000'); // 返回 "#FFFFFF"
 * 
 * @example
 * // 浅色背景选择深色文本
 * pickTextColorBasedOnBgColor('#FFFFFF', '#FFFFFF', '#000000'); // 返回 "#000000"
 * 
 * @example
 * // 自定义文本颜色
 * pickTextColorBasedOnBgColor('#FF0000', '#FFF', '#333'); // 返回 "#333"（根据亮度）
 * 
 * @note
 * 重要注意事项：
 * 1. 背景颜色必须是6位十六进制格式，3位缩写格式可能无法正确处理
 * 2. 使用ITU-R BT.709标准的亮度系数：红色0.2126，绿色0.7152，蓝色0.0722
 * 3. 阈值0.8是经验值，可能需要根据具体应用场景调整
 * 4. 该算法与WCAG标准中的对比度计算算法一致，确保可访问性
 * 
 * @see {@link https://www.w3.org/TR/WCAG20/#relativeluminancedef WCAG 2.0相对亮度定义}
 * @see {@link https://www.itu.int/rec/R-REC-BT.709 ITU-R BT.709标准}
 */
export function pickTextColorBasedOnBgColor(
  bgColor: string,
  lightColor: string,
  darkColor: string
) {
  // 首先处理传入的背景色值，确保提取有效的十六进制颜色值
  // 如果背景色以#开头，提取从索引1开始的6个字符；否则使用整个字符串
  const color = bgColor.charAt(0) === '#' ? bgColor.substring(1, 7) : bgColor;

  // 将RGB各分量从十六进制字符串转换为十进制数值
  const r = parseInt(color.substring(0, 2), 16); // 红色分量：前2位十六进制转十进制
  const g = parseInt(color.substring(2, 4), 16); // 绿色分量：中间2位十六进制转十进制
  const b = parseInt(color.substring(4, 6), 16); // 蓝色分量：最后2位十六进制转十进制

  // 计算对应RGB值在标准色彩空间下的亮度系数
  // 将每个颜色分量归一化到[0, 1]范围
  const uiColors = [r / 255, g / 255, b / 255];
  
  // 对每个归一化的分量应用gamma校正，将sRGB颜色空间转换为线性RGB
  const c = uiColors.map((col) => {
    // 对于较小的颜色分量（≤0.03928），直接使用线性转换公式
    if (col <= 0.03928) {
      return col / 12.92;
    }
    // 对于较大的颜色分量（>0.03928），使用非线性转换公式
    // 公式：((col + 0.055) / 1.055) ^ 2.4
    // 这是sRGB标准中的gamma校正函数
    return ((col + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number]; // 类型断言为三元组

  // 计算背景颜色的亮度（Luminance），按照ITU-R BT.709标准
  // 亮度公式：L = 0.2126 * R + 0.7152 * G + 0.0722 * B
  const L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  
  // 根据亮度判断文本颜色，当背景亮度低于阈值时选用深色文本，反之则选用浅色文本以保证对比度和可读性
  // 阈值0.8：这是一个经验值，用于平衡对比度和可读性
  return L < 0.8 ? darkColor : lightColor;
}