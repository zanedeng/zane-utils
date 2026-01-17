/**
 * 将扁平数据转换为树形结构
 * 
 * @description 将具有父子关系的扁平数组转换为嵌套的树形结构。
 * 函数会修改原始数据对象，为其添加children属性来构建树形关系。
 * 
 * @template T - 树节点的类型
 * @param data - 扁平数据数组，每个元素应有唯一ID和父ID
 * @param id - 节点ID字段名，默认为'id'
 * @param parentId - 父节点ID字段名，默认为'parentId'
 * @param children - 子节点列表字段名，默认为'children'
 * @returns 转换后的树形结构数组
 * 
 * @remarks
 * 转换算法步骤：
 * 1. 创建两个映射：childrenListMap（按父ID分组子节点）和nodeIds（ID到节点的映射）
 * 2. 遍历数据填充映射表
 * 3. 找出所有没有父节点的节点作为树的根节点
 * 4. 递归为每个节点添加子节点
 * 
 * @example
 * // 基本用法
 * const flatData = [
 *   { id: 1, name: 'Node 1', parentId: null },
 *   { id: 2, name: 'Node 2', parentId: 1 },
 *   { id: 3, name: 'Node 3', parentId: 1 },
 *   { id: 4, name: 'Node 4', parentId: 2 }
 * ];
 * 
 * const tree = convertToTree(flatData);
 * // 结果为：
 * // [
 * //   {
 * //     id: 1,
 * //     name: 'Node 1',
 * //     parentId: null,
 * //     children: [
 * //       { id: 2, name: 'Node 2', parentId: 1, children: [...] },
 * //       { id: 3, name: 'Node 3', parentId: 1, children: [] }
 * //     ]
 * //   }
 * // ]
 * 
 * @note
 * 重要注意事项：
 * 1. 此函数会直接修改原始数据对象，为每个节点添加children属性
 * 2. 假设数据中的ID是唯一的，parentId指向其他节点的ID
 * 3. parentId为null、undefined或不存在的节点将被视为根节点
 * 4. 算法时间复杂度为O(n)
 * 
 * @see 扁平转树形算法参考
 */
export function convertToTree<T>(
  data: any[],
  id?: string,
  parentId?: string,
  children?: string
): T[] {
  // 配置对象：设置字段名，使用传入值或默认值
  const config: {
    id: string
    parentId: string
    childrenList: string
  } = {
    id: id || 'id',
    parentId: parentId || 'parentId',
    childrenList: children || 'children',
  }

  // childrenListMap：按父节点ID分组，存储所有子节点数组
  const childrenListMap: any = {}
  // nodeIds：节点ID到节点对象的映射，用于快速查找节点
  const nodeIds: any = {}
  // tree：最终返回的树形结构数组（根节点集合）
  const tree: T[] = []

  // 第一遍遍历：构建childrenListMap和nodeIds映射
  for (const d of data) {
    const parentId = d[config.parentId]
    // 如果此父ID还没有对应的子节点数组，创建一个
    if (childrenListMap[parentId] == null) {
      childrenListMap[parentId] = []
    }
    // 将节点ID映射到节点对象
    nodeIds[d[config.id]] = d
    // 将此节点添加到对应父节点的子节点列表中
    childrenListMap[parentId].push(d)
  }

  // 第二遍遍历：找出所有根节点（没有父节点的节点）
  for (const d of data) {
    const parentId = d[config.parentId]
    // 如果父节点不存在（nodeIds中没有此父ID），说明这是一个根节点
    if (nodeIds[parentId] == null) {
      tree.push(d)
    }
  }

  /**
   * 递归函数：为节点添加子节点
   * 
   * @param o - 当前处理的节点
   */
  const adaptToChildrenList = (o: any) => {
    // 如果当前节点有子节点（在childrenListMap中存在）
    if (childrenListMap[o[config.id]] !== null) {
      // 为当前节点添加children属性，赋值为子节点数组
      o[config.childrenList] = childrenListMap[o[config.id]]
    }
    // 如果当前节点有子节点，递归处理每个子节点
    if (o[config.childrenList]) {
      for (const c of o[config.childrenList]) {
        adaptToChildrenList(c)
      }
    }
  }

  // 对每个根节点应用递归函数，构建完整的树形结构
  for (const t of tree) {
    adaptToChildrenList(t)
  }

  // 返回构建好的树形结构
  return tree
}