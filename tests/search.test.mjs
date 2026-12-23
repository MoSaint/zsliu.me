import test from 'node:test'
import assert from 'node:assert/strict'
import { tokenizeForSearch } from '../docs/.vitepress/lib/search.mjs'

test('中文长句被拆为单字与相邻二元词，而不是一个整词', () => {
  const tokens = tokenizeForSearch('写给自己的排错清单')
  assert.ok(tokens.includes('排'))
  assert.ok(tokens.includes('错'))
  assert.ok(tokens.includes('排错'))
  assert.ok(tokens.includes('错清'))
  assert.ok(!tokens.includes('写给自己的排错清单'))
  assert.equal(tokens.filter((t) => t.length === 1).length, 9)
  assert.equal(tokens.filter((t) => t.length === 2).length, 8)
})

test('中英混排同时保留英文单词并统一小写', () => {
  const tokens = tokenizeForSearch('用 Python 批量重命名')
  assert.ok(tokens.includes('python'))
  assert.ok(tokens.includes('批量'))
  assert.ok(tokens.includes('重命'))
  assert.ok(tokens.includes('命名'))
})

test('标题中的英文、数字和中文词组都能被检索', () => {
  const tokens = tokenizeForSearch('统计 Markdown 字数与阅读时长 3 分钟')
  assert.ok(tokens.includes('markdown'))
  assert.ok(tokens.includes('字数'))
  assert.ok(tokens.includes('阅读'))
  assert.ok(tokens.includes('分钟'))
  assert.ok(tokens.includes('3'))
})

test('标点断开中文短语但不会破坏词内二元组', () => {
  const tokens = tokenizeForSearch('Git 提交，为什么写学习手记？')
  assert.ok(tokens.includes('git'))
  assert.ok(tokens.includes('提交'))
  assert.ok(tokens.includes('学习'))
  assert.ok(tokens.includes('手记'))
  assert.ok(!tokens.includes('提交为'))
})

test('空值与无文字输入安全返回空数组', () => {
  assert.deepEqual(tokenizeForSearch(''), [])
  assert.deepEqual(tokenizeForSearch(null), [])
  assert.deepEqual(tokenizeForSearch('—— ！？ 12.34 '), ['12', '34'])
})

test('分词函数脱离模块后仍可运行（VitePress 会用 toString 序列化到浏览器）', () => {
  const revived = new Function(`return (${tokenizeForSearch.toString()})`)()
  for (const sample of ['写给自己的排错清单', '用 Python 批量重命名', 'Markdown 字数', '']) {
    assert.deepEqual(revived(sample), tokenizeForSearch(sample))
  }
  assert.ok(revived('写给自己的排错清单').includes('排错'))
  assert.ok(revived('用 Python 批量重命名').includes('python'))
})
