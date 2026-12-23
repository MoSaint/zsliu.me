---
title: 批量重命名：先预览，再动手
description: 给一堆文件名统一加前缀或后缀；默认只预览，加上 --apply 才会真正修改，并在动手前检查重名冲突。
date: 2026-12-18
tags: [Python, 效率]
language: Python
sample: true
---

# 批量重命名：先预览，再动手

整理下载目录时，经常遇到 `IMG_2048.jpg`、`IMG_2049.jpg` 这样看不出内容的名字。这个脚本用来给同一目录下的文件统一加前缀或后缀，比如按月份归档截图，或者给文档加上项目名。

它只有一条安全原则：**默认只预览，确认无误后加 `--apply` 才真正改名**。如果目标文件名已经存在，或者同批改名会互相撞名，就整个批次都不改，避免改到一半留下烂摊子。

## 用法

先预览，不改任何文件：

```bash
python batch_rename.py ./screenshots --prefix "2026-12-"
```

输出类似：

```text
[预览] IMG_2048.jpg -> 2026-12-IMG_2048.jpg
[预览] IMG_2049.jpg -> 2026-12-IMG_2049.jpg
预览：将重命名 2 个文件。加上 --apply 才会真正执行。
```

核对后加 `--apply` 执行；也可以把新名字加在扩展名前面，例如 `--suffix "_notes"` 会把 `draft.md` 变成 `draft_notes.md`。加了后缀后如果与已有文件重名，会输出 `[跳过]` 并以非零状态退出，此时不会修改任何文件。

## 完整脚本

保存为 `batch_rename.py`，只需要 Python 3.10 及以上，不依赖第三方库：

```python
#!/usr/bin/env python3
"""批量给同一目录下的文件加前缀或后缀；默认只预览，--apply 才写盘。"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path


def build_plan(
    directory: Path, prefix: str, suffix: str
) -> tuple[list[tuple[Path, Path]], list[tuple[Path, str]]]:
    """返回 (可执行的改名计划, 冲突列表)；先全部检查，再决定是否动手。"""
    files = sorted(
        (p for p in directory.iterdir() if p.is_file() and not p.name.startswith(".")),
        key=lambda p: p.name.casefold(),
    )
    plan: list[tuple[Path, Path]] = []
    conflicts: list[tuple[Path, str]] = []
    reserved: set[str] = set()

    for source in files:
        new_name = f"{prefix}{source.stem}{suffix}{source.suffix}"
        if new_name == source.name:
            continue
        if Path(new_name).name != new_name or new_name in {".", ".."}:
            conflicts.append((source, f"非法的新文件名：{new_name!r}"))
            continue
        target = source.with_name(new_name)
        key = os.path.normcase(str(target.resolve())).casefold()
        if target.exists() or key in reserved:
            conflicts.append((source, f"目标已存在或与本次改名冲突：{new_name}"))
            continue
        reserved.add(key)
        plan.append((source, target))

    return plan, conflicts


def main(argv: list[str] | None = None) -> int:
    # 统一用 UTF-8 输出，避免 Windows 管道默认使用 GBK 导致重定向或测试乱码。
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(
        description="批量给同一目录下的文件加前缀或后缀（默认只预览）。"
    )
    parser.add_argument("directory", type=Path, help="要处理的目录（不会进入子目录）")
    parser.add_argument("--prefix", default="", help="加在原文件名前面的内容")
    parser.add_argument("--suffix", default="", help="加在原主干名后面的内容")
    parser.add_argument("--apply", action="store_true", help="真正执行改名；不加只预览")
    args = parser.parse_args(argv)

    if not args.directory.is_dir():
        parser.error(f"不是目录：{args.directory}")
    if not args.prefix and not args.suffix:
        parser.error("--prefix 和 --suffix 至少提供一个")
    if any(sep in part for part in (args.prefix, args.suffix) for sep in ("/", "\\")):
        parser.error("前缀和后缀不能包含路径分隔符 / 或 \\")

    plan, conflicts = build_plan(args.directory, args.prefix, args.suffix)

    if not plan and not conflicts:
        print("没有需要改名的文件。")
        return 0

    if conflicts and args.apply:
        for source, reason in conflicts:
            print(f"[跳过] {source.name}：{reason}", file=sys.stderr)
        print("发现冲突，未修改任何文件。", file=sys.stderr)
        return 1

    mode = "执行" if args.apply else "预览"
    for source, target in plan:
        print(f"[{mode}] {source.name} -> {target.name}")
    for source, reason in conflicts:
        print(f"[跳过] {source.name}：{reason}", file=sys.stderr)

    if args.apply:
        for source, target in plan:
            source.rename(target)
        print(f"完成：重命名 {len(plan)} 个文件。")
    else:
        print(f"预览：将重命名 {len(plan)} 个文件。加上 --apply 才会真正执行。")
    return 1 if conflicts else 0


if __name__ == "__main__":
    raise SystemExit(main())
```

## 要注意的地方

- 只处理指定目录第一层的普通文件，不进子目录，默认忽略以 `.` 开头的隐藏文件。
- 后缀是加在“主干名”和扩展名之间，而不是文件名最末尾；`draft.md` 加 `_notes` 得到 `draft_notes.md`。
- 预览时若发现冲突，会列出 `[跳过]` 原因并以状态码 `1` 退出；加 `--apply` 时若存在任何冲突，则一个文件都不会改。建议先处理冲突，再重新预览和执行。
- 只改文件名，不碰文件内容。仍建议在批量操作前确认目录已被 Git 跟踪或有备份。
