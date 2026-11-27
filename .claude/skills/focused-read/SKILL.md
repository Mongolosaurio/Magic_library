---
name: focused-read
description: Use before reading files for any action in this project. Finds the relevant lines first, then calls Read with offset and limit so only that part is loaded.
argument-hint: "[task]"
---

# Focused reading

Task: $ARGUMENTS
(If empty, apply this to the current task. If given, do that task this way.)

## Before each read
1. Locate: search with `grep -n` for the function, text or style name. It shows line numbers.
2. Choose: `offset` = a few lines before the match. `limit` = enough for the whole
   function, block or style rule, usually 20 to 80 lines.
3. Call Read with both `offset` and `limit`.
4. If the block is cut off, read only the next part (`offset` = old offset + old limit).

## Read the whole file only when
- it has fewer than 80 lines (check with `wc -l`),
- it is going to be rewritten completely, or
- most of it is needed for the task.

Do not read again lines that are already in the conversation.
