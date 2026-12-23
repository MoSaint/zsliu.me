---
title: 统计 Markdown 字数与阅读时长
description: 递归统计一个目录里的 Markdown 文件，自动忽略 frontmatter、代码块与行内代码，给出中文字符数、英文词数和预计阅读时间。
date: 2026-11-23
tags: [Markdown, Python]
language: Python
sample: true
---

# 统计 Markdown 字数与阅读时长

写公众号预览、整理讲义或者只是想知道自己这周写了多少字时，`wc -w` 对中文并不友好：它按空白分词，一整段中文可能只算一个词。这个小脚本把中文和英文分开统计，并给出一个粗略的阅读时长。

它只统计真正需要读的文字：YAML frontmatter、围栏代码块（```` ``` ```` 或 `~~~`）和行内代码都会先被去掉；表格、链接文字、引用和标题里的文字照常计入。

## 用法

把一个目录传给它，会递归找出其中的 `.md` 与 `.markdown` 文件，并跳过隐藏目录：

```bash
python markdown_word_count.py ./notes
```

输出类似：

```text
文件                                 中文字符  英文词  预计阅读
why-keep-a-learning-log.md                 420       6   2 分钟
sub/debugging-checklist.md                 380       2   2 分钟
------------------------------------------------------------------
合计                                       800       8   3 分钟
```

加上 `--json` 可以输出适合继续处理的 JSON；也可以只传一个文件路径。

## 完整脚本

保存为 `markdown_word_count.py`，同样只依赖 Python 标准库：

```python
#!/usr/bin/env python3
"""统计 Markdown 文件的中文字符数、英文词数和预计阅读时间。"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any

FRONT_MATTER = re.compile(r"\A---[ \t]*\n.*?\n---[ \t]*(?:\n|\Z)", re.S)
FENCED_CODE = re.compile(
    r"^[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n.*?^[ \t]{0,3}\1[ \t]*$", re.M | re.S
)
INLINE_CODE = re.compile(r"`[^`\n]*`")
IMAGE = re.compile(r"!\[[^\]]*\]\([^)]*\)")
LINK = re.compile(r"\[([^\]]+)\]\([^)]*\)")
HTML_TAG = re.compile(r"<[^>\n]+>")
HEADING_OR_LIST = re.compile(r"^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+", re.M)
CJK = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]")
WORD = re.compile(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*")


def strip_markdown(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = FRONT_MATTER.sub("", text)
    text = FENCED_CODE.sub(" ", text)
    text = INLINE_CODE.sub(" ", text)
    text = IMAGE.sub(" ", text)
    text = LINK.sub(r"\1", text)
    text = HTML_TAG.sub(" ", text)
    text = HEADING_OR_LIST.sub(" ", text)
    return re.sub(r"[*_~]{1,3}", "", text)


def analyze(text: str) -> tuple[int, int, int]:
    plain = strip_markdown(text)
    cjk = len(CJK.findall(plain))
    latin = len(WORD.findall(CJK.sub(" ", plain)))
    # 中文按 300 字/分钟，英文按 200 词/分钟，向上取整到分钟。
    minutes = max(1, math.ceil(cjk / 300 + latin / 200)) if cjk or latin else 0
    return cjk, latin, minutes


def cell_len(text: str) -> int:
    return sum(2 if unicodedata.east_asian_width(ch) in "WF" else 1 for ch in text)


def pad(text: str, width: int) -> str:
    return text + " " * max(0, width - cell_len(text))


def right(text: str, width: int) -> str:
    return " " * max(0, width - cell_len(text)) + text


def collect(target: Path) -> list[Path]:
    if target.is_file():
        return [target] if target.suffix.lower() in {".md", ".markdown"} else []
    found = []
    for path in target.rglob("*"):
        relative = path.relative_to(target)
        if not path.is_file() or any(part.startswith(".") for part in relative.parts):
            continue
        if path.suffix.lower() in {".md", ".markdown"}:
            found.append(path)
    return sorted(found, key=lambda p: p.relative_to(target).as_posix().casefold())


def main(argv: list[str] | None = None) -> int:
    # 统一用 UTF-8 输出，保证重定向、管道和其他程序读取时不乱码。
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="统计 Markdown 文件字数与阅读时长。")
    parser.add_argument("path", type=Path, help="单个 Markdown 文件或要递归统计的目录")
    parser.add_argument("--json", action="store_true", help="输出 JSON，方便脚本继续处理")
    args = parser.parse_args(argv)

    if not args.path.exists():
        parser.error(f"路径不存在：{args.path}")
    files = collect(args.path)
    if not files:
        print("没有找到 Markdown 文件。")
        return 0

    rows: list[dict[str, Any]] = []
    for path in files:
        cjk, latin, minutes = analyze(path.read_text(encoding="utf-8"))
        name = path.name if args.path.is_file() else path.relative_to(args.path).as_posix()
        rows.append({"file": name, "cjk": cjk, "words": latin, "minutes": minutes})

    total_cjk = sum(row["cjk"] for row in rows)
    total_words = sum(row["words"] for row in rows)
    total_minutes = 0 if total_cjk == 0 and total_words == 0 else max(
        1, math.ceil(total_cjk / 300 + total_words / 200)
    )
    if args.json:
        print(
            json.dumps(
                {
                    "files": rows,
                    "total": {"cjk": total_cjk, "words": total_words, "minutes": total_minutes},
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    name_width = max(cell_len("文件"), *(cell_len(row["file"]) for row in rows))
    width = name_width + 2 + 8 + 2 + 6 + 2 + 8
    print(f"{pad('文件', name_width)}  {pad('中文字符', 8)}  {pad('英文词', 6)}  {pad('预计阅读', 8)}")
    for row in rows:
        print(
            f"{pad(row['file'], name_width)}  {right(str(row['cjk']), 8)}  "
            f"{right(str(row['words']), 6)}  {right(str(row['minutes']) + ' 分钟', 8)}"
        )
    print("-" * width)
    print(
        f"{pad('合计', name_width)}  {right(str(total_cjk), 8)}  "
        f"{right(str(total_words), 6)}  {right(str(total_minutes) + ' 分钟', 8)}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

## 统计口径

- 汉字按单个字符计数，英文和数字按连续词计数；标点、Markdown 标记不算。
- 阅读时长按“中文 300 字/分钟 + 英文 200 词/分钟”估算后向上取整，空文件记为 0 分钟；这只是估算，不反映文章难度。
- 围栏代码块用成对的 ```` ``` ```` 或 `~~~`，未闭合的代码块不会被当作代码忽略；脚本也不解析 frontmatter 以外的 YAML 或内嵌 HTML。
- 目录模式会跳过以 `.` 开头的隐藏文件和隐藏目录，例如 `.git`；只统计 `.md` 和 `.markdown`。
- 文本按 UTF-8 读取，其他编码会直接报错，避免悄悄统计出错误的字数。
