import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PYTHON = process.env.PYTHON || 'python'

function tempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `zsliu-${prefix}-`))
}

/** The article is the single source of truth: extract its first ```python block and run that. */
function extractPythonFromArticle(relativePath) {
  const markdown = fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
  const match = /```python\r?\n([\s\S]*?)\r?\n```/.exec(markdown)
  assert.ok(match, 'expected a python code block in ' + relativePath)
  return match[1] + '\n'
}

function runPython(scriptPath, args, cwd) {
  return spawnSync(PYTHON, [scriptPath, ...args], { cwd, encoding: 'utf8' })
}

function writeArticles(dir) {
  fs.writeFileSync(path.join(dir, 'batch_rename.py'), extractPythonFromArticle('docs/scripts/batch-rename.md'))
  fs.writeFileSync(path.join(dir, 'markdown_word_count.py'), extractPythonFromArticle('docs/scripts/markdown-word-count.md'))
}

test('batch_rename: preview never touches files, apply renames and keeps contents', () => {
  const work = tempDir('rename')
  writeArticles(work)
  const target = path.join(work, 'downloads')
  fs.mkdirSync(target)
  fs.writeFileSync(path.join(target, 'b.txt'), 'B')
  fs.writeFileSync(path.join(target, 'a.txt'), 'A')
  fs.writeFileSync(path.join(target, '.hidden.txt'), 'H')
  fs.mkdirSync(path.join(target, 'folder'))

  const preview = runPython(path.join(work, 'batch_rename.py'), [target, '--prefix', '2026-'], work)
  assert.equal(preview.status, 0, preview.stderr)
  assert.match(preview.stdout, /\[预览\] a\.txt -> 2026-a\.txt/)
  assert.match(preview.stdout, /加上 --apply 才会真正执行/)
  assert.deepEqual(fs.readdirSync(target).sort(), ['.hidden.txt', 'a.txt', 'b.txt', 'folder'])

  const applied = runPython(path.join(work, 'batch_rename.py'), [target, '--prefix', '2026-', '--apply'], work)
  assert.equal(applied.status, 0, applied.stderr)
  assert.match(applied.stdout, /完成：重命名 2 个文件/)
  assert.deepEqual(fs.readdirSync(target).sort(), ['.hidden.txt', '2026-a.txt', '2026-b.txt', 'folder'])
  assert.equal(fs.readFileSync(path.join(target, '2026-a.txt'), 'utf8'), 'A')
  assert.equal(fs.readFileSync(path.join(target, '2026-b.txt'), 'utf8'), 'B')
  assert.equal(fs.readFileSync(path.join(target, '.hidden.txt'), 'utf8'), 'H')
})

test('batch_rename: suffix goes before the extension and a conflict aborts the whole batch', () => {
  const work = tempDir('rename-conflict')
  writeArticles(work)
  const target = path.join(work, 'docs')
  fs.mkdirSync(target)
  fs.writeFileSync(path.join(target, 'a.txt'), 'SOURCE')
  fs.writeFileSync(path.join(target, '2026-a.txt'), 'EXISTING')
  fs.writeFileSync(path.join(target, 'b.txt'), 'B')

  const blocked = runPython(path.join(work, 'batch_rename.py'), [target, '--prefix', '2026-', '--apply'], work)
  assert.equal(blocked.status, 1)
  assert.match(blocked.stderr, /\[跳过\] a\.txt：目标已存在或与本次改名冲突：2026-a\.txt/)
  assert.match(blocked.stderr, /发现冲突，未修改任何文件/)
  // a.txt is blocked, and b.txt must also remain untouched (no partial rename).
  assert.deepEqual(fs.readdirSync(target).sort(), ['2026-a.txt', 'a.txt', 'b.txt'])
  assert.equal(fs.readFileSync(path.join(target, '2026-a.txt'), 'utf8'), 'EXISTING')
  assert.equal(fs.readFileSync(path.join(target, 'b.txt'), 'utf8'), 'B')

  const suffixDir = path.join(work, 'notes')
  fs.mkdirSync(suffixDir)
  fs.writeFileSync(path.join(suffixDir, 'draft.md'), 'draft')
  const suffixed = runPython(path.join(work, 'batch_rename.py'), [suffixDir, '--suffix', '_notes', '--apply'], work)
  assert.equal(suffixed.status, 0, suffixed.stderr)
  assert.deepEqual(fs.readdirSync(suffixDir), ['draft_notes.md'])
})

test('markdown_word_count: ignores frontmatter and code, skips hidden files, supports --json', () => {
  const work = tempDir('wordcount')
  writeArticles(work)
  const notes = path.join(work, 'notes')
  fs.mkdirSync(path.join(notes, 'sub'), { recursive: true })
  fs.mkdirSync(path.join(notes, '.git'), { recursive: true })
  fs.writeFileSync(
    path.join(notes, 'a.md'),
    [
      '---',
      'title: 这段 frontmatter 不算',
      'tags: [示例]',
      '---',
      '# 标题',
      '',
      '你好，世界！ hello world',
      '',
      '`inline_code()` 和 [链接文字](https://example.com)',
      '',
      '```python',
      'print("代码里的中文不算")',
      '```',
      '',
    ].join('\n'),
  )
  fs.writeFileSync(path.join(notes, 'sub', 'b.md'), '## 子文档\n\nSecond note with two words.\n')
  fs.writeFileSync(path.join(notes, '.hidden.md'), '隐藏内容不算。\n')
  fs.writeFileSync(path.join(notes, '.git', 'ignored.md'), '隐藏目录不算。\n')
  fs.writeFileSync(path.join(notes, 'image.png'), 'not markdown')

  const result = runPython(path.join(work, 'markdown_word_count.py'), [notes, '--json'], work)
  assert.equal(result.status, 0, result.stderr)
  const data = JSON.parse(result.stdout)
  assert.deepEqual(data.files, [
    { file: 'a.md', cjk: 11, words: 2, minutes: 1 },
    { file: 'sub/b.md', cjk: 3, words: 5, minutes: 1 },
  ])
  assert.deepEqual(data.total, { cjk: 14, words: 7, minutes: 1 })

  const human = runPython(path.join(work, 'markdown_word_count.py'), [notes], work)
  assert.equal(human.status, 0, human.stderr)
  assert.match(human.stdout, /合计/)
  assert.match(human.stdout, /a\.md/)

  const single = runPython(path.join(work, 'markdown_word_count.py'), [path.join(notes, 'sub', 'b.md'), '--json'], work)
  assert.equal(single.status, 0, single.stderr)
  assert.deepEqual(JSON.parse(single.stdout).files, [{ file: 'b.md', cjk: 3, words: 5, minutes: 1 }])
})

test('markdown_word_count: empty Markdown reports zero minutes; directory without Markdown is handled', () => {
  const work = tempDir('wordcount-empty')
  writeArticles(work)
  const notes = path.join(work, 'notes')
  fs.mkdirSync(notes)
  fs.writeFileSync(path.join(notes, 'empty.md'), '---\ntitle: 只有元数据\n---\n\n```bash\necho hi\n```\n')
  const result = runPython(path.join(work, 'markdown_word_count.py'), [notes, '--json'], work)
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(JSON.parse(result.stdout), {
    files: [{ file: 'empty.md', cjk: 0, words: 0, minutes: 0 }],
    total: { cjk: 0, words: 0, minutes: 0 },
  })

  const nothing = path.join(work, 'nothing')
  fs.mkdirSync(nothing)
  const noMatch = runPython(path.join(work, 'markdown_word_count.py'), [nothing], work)
  assert.equal(noMatch.status, 0, noMatch.stderr)
  assert.match(noMatch.stdout, /没有找到 Markdown 文件/)
})
