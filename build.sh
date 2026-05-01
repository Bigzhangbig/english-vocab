#!/bin/bash
# 构建脚本 - 将 vocabulary.json 嵌入 HTML 生成完整应用

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TEMPLATE_FILE="$SCRIPT_DIR/vocabulary-app.html"
JSON_FILE="$SCRIPT_DIR/vocabulary.json"
OUTPUT_FILE="$SCRIPT_DIR/index.html"

if [ ! -f "$TEMPLATE_FILE" ]; then
    echo "错误: 找不到模板文件 $TEMPLATE_FILE"
    exit 1
fi

if [ ! -f "$JSON_FILE" ]; then
    echo "错误: 找不到词汇数据文件 $JSON_FILE"
    exit 1
fi

# 读取 JSON 数据
VOCAB_DATA=$(cat "$JSON_FILE")

# 使用 Python 进行替换
python3 << EOF
import re

# 读取模板
with open('$TEMPLATE_FILE', 'r', encoding='utf-8') as f:
    content = f.read()

# 读取 JSON 数据
with open('$JSON_FILE', 'r', encoding='utf-8') as f:
    vocab_json = f.read()

# 替换占位符
content = content.replace('{{VOCAB_DATA}}', vocab_json)

# 写入输出文件
with open('$OUTPUT_FILE', 'w', encoding='utf-8') as f:
    f.write(content)

print(f"✓ 生成完成: $OUTPUT_FILE")
print(f"  - 词汇数据: {len(vocab_json)} 字符")
EOF
