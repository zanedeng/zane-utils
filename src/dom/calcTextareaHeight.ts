import { isFirefox } from "../env/isFirefox";
import { isNumber } from "../is/isNumber";

type TextAreaHeight = {
  height: string;
  minHeight?: string;
};

type NodeStyle = {
  borderSize: number;
  boxSizing: string;
  contextStyle: string[][];
  paddingSize: number;
};

/**
 * 隐藏textarea的样式配置
 * 用于创建一个不可见的textarea来计算滚动高度，同时避免影响页面布局和用户交互
 */
const HIDDEN_STYLE = {
  height: '0',
  overflow: isFirefox() ? '' : 'hidden',
  position: 'absolute',
  right: '0',
  top: '0',
  visibility: 'hidden',
  'z-index': '-1000',
};

/**
 * 影响文本高度的CSS属性列表
 * 这些属性会影响textarea的内容高度计算，需要从目标元素复制到隐藏元素
 */
const CONTEXT_STYLE = [
  'letter-spacing',
  'line-height',
  'padding-top',
  'padding-bottom',
  'font-family',
  'font-weight',
  'font-size',
  'text-rendering',
  'text-transform',
  'width',
  'text-indent',
  'padding-left',
  'padding-right',
  'border-width',
  'box-sizing',
  'word-break',
];

/**
 * 隐藏的textarea元素，用于高度计算
 * 使用单例模式，避免重复创建和销毁DOM元素
 */
let hiddenTextarea: HTMLTextAreaElement | undefined;

/**
 * 计算目标元素的样式信息
 * 提取影响文本高度的关键CSS属性值
 * 
 * @param targetElement - 需要计算样式的目标元素
 * @returns 包含边框大小、盒模型、上下文样式和内边距大小的对象
 */
function calculateNodeStyling(targetElement: Element): NodeStyle {
  // 获取目标元素的计算后样式
  const style = window.getComputedStyle(targetElement);

  // 获取盒模型类型（border-box 或 content-box）
  const boxSizing = style.getPropertyValue('box-sizing');

  // 计算上下内边距总和
  const paddingSize =
    Number.parseFloat(style.getPropertyValue('padding-bottom')) +
    Number.parseFloat(style.getPropertyValue('padding-top'));

  // 计算上下边框宽度总和
  const borderSize =
    Number.parseFloat(style.getPropertyValue('border-bottom-width')) +
    Number.parseFloat(style.getPropertyValue('border-top-width'));

  // 提取所有影响文本高度的CSS属性值
  const contextStyle = CONTEXT_STYLE.map((name) => [
    name,
    style.getPropertyValue(name),
  ]);

  return { borderSize, boxSizing, contextStyle, paddingSize };
}

/**
 * 计算textarea的自适应高度
 * 
 * 此函数通过创建一个隐藏的textarea副本来计算目标textarea的内容高度，
 * 支持根据最小行数和最大行数限制高度。常用于实现自适应高度的文本输入框。
 * 
 * 原理：
 * 1. 创建一个与目标textarea样式相同的隐藏textarea
 * 2. 将目标textarea的内容复制到隐藏textarea
 * 3. 测量隐藏textarea的滚动高度
 * 4. 根据盒模型、最小行数和最大行数调整最终高度
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 计算自适应高度，最小1行，最大5行
 * const height = calcTextareaHeight(textarea, 1, 5);
 * textarea.style.height = height.height;
 * if (height.minHeight) {
 *   textarea.style.minHeight = height.minHeight;
 * }
 * 
 * @param {HTMLTextAreaElement} targetElement - 需要计算高度的目标textarea元素
 * @param {number} [minRows=1] - 最小行数，默认1行
 * @param {number} [maxRows] - 最大行数，可选参数
 * @returns {TextAreaHeight} 包含计算后高度和最小高度的对象
 */
export function calcTextareaHeight(
  targetElement: HTMLTextAreaElement,
  minRows = 1,
  maxRows?: number,
): TextAreaHeight {
  // 创建或复用隐藏的textarea元素
  if (!hiddenTextarea) {
    hiddenTextarea = document.createElement('textarea');
    // 将隐藏textarea插入到目标元素的父元素中，确保样式继承的一致性
    (targetElement.parentNode ?? document.body).append(hiddenTextarea);
  }

  // 获取目标元素的样式信息
  const { borderSize, boxSizing, contextStyle, paddingSize } =
    calculateNodeStyling(targetElement);

  // 将目标元素的文本相关样式复制到隐藏textarea
  contextStyle.forEach(([key, value]) =>
    hiddenTextarea?.style.setProperty(key, value),
  );

  // 应用隐藏样式，确保元素不可见且不影响布局
  Object.entries(HIDDEN_STYLE).forEach(([key, value]) =>
    hiddenTextarea?.style.setProperty(key, value, 'important'),
  );

  // 将目标textarea的内容（或占位符）复制到隐藏textarea进行测量
  hiddenTextarea.value = targetElement.value || targetElement.placeholder || '';

  // 获取滚动高度（内容实际高度）
  let height = hiddenTextarea.scrollHeight;
  const result = {} as TextAreaHeight;

  // 根据盒模型调整高度
  if (boxSizing === 'border-box') {
    // border-box：高度包含边框和内边距，需要加上边框大小
    height = height + borderSize;
  } else if (boxSizing === 'content-box') {
    // content-box：高度只包含内容，需要减去内边距
    height = height - paddingSize;
  }

  // 计算单行高度：清空内容后测量单行高度
  hiddenTextarea.value = '';
  const singleRowHeight = hiddenTextarea.scrollHeight - paddingSize;

  // 根据最小行数计算最小高度
  if (isNumber(minRows)) {
    let minHeight = singleRowHeight * minRows;
    if (boxSizing === 'border-box') {
      // border-box：最小高度需要加上内边距和边框
      minHeight = minHeight + paddingSize + borderSize;
    }
    // 取计算高度和最小高度的较大值
    height = Math.max(minHeight, height);
    result.minHeight = `${minHeight}px`;
  }

  // 根据最大行数计算最大高度限制
  if (isNumber(maxRows)) {
    let maxHeight = singleRowHeight * maxRows;
    if (boxSizing === 'border-box') {
      // border-box：最大高度需要加上内边距和边框
      maxHeight = maxHeight + paddingSize + borderSize;
    }
    // 取计算高度和最大高度的较小值
    height = Math.min(maxHeight, height);
  }

  // 设置最终高度
  result.height = `${height}px`;

  // 清理隐藏的textarea元素
  hiddenTextarea.remove();
  hiddenTextarea = undefined;

  return result;
}