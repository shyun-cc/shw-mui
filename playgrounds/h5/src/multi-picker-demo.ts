// 通用选项，仅供两端 playground 对照演示。
export const MULTI_OPTIONS = [
  { id: 0, name: '选项一', description: '支持数字 0 作为标识' },
  { id: 1, name: '选项二' }, { id: 2, name: '选项三' }, { id: 3, name: '选项四' },
  { id: 4, name: '这是一条用于演示标签横向滚动和完整文字浏览的长名称选项' },
  { id: 5, name: '禁用选项', disabled: true }, { id: 6, name: '选项七' }, { id: 7, name: '选项八' },
]
export const TREE_OPTIONS = [
  { id: 'a', name: '分类 A', children: [
    { id: 'a1', name: '子分类 A1', children: [
      { id: 'a11', name: '选项一' }, { id: 'a12', name: '选项二' }, { id: 'a13', name: '选项三' },
    ] },
    { id: 'a2', name: '子分类 A2', children: [
      { id: 'a21', name: '选项一' }, { id: 'a22', name: '这是一条用于演示完整路径标签横向浏览的长名称' },
    ] },
    { id: 'a3', name: '选项 A3' },
  ] },
  { id: 'b', name: '分类 B', children: [
    { id: 'b1', name: '子分类 B1', children: [{ id: 'b11', name: '选项一' }, { id: 'b12', name: '选项二' }] },
    { id: 'b2', name: '禁用分类', disabled: true, children: [{ id: 'b21', name: '禁用后代' }] },
  ] },
]
