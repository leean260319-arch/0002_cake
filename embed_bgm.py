#!/usr/bin/env python3
"""BGM을 HTML에 내장하는 스크립트"""

import base64
import os

# BGM 파일 경로
BGM_FILE = "bgm.webm"
OUTPUT_FILE = "ggirick.html"

# BGM 파일 읽기
print(f"Reading {BGM_FILE}...")
with open(BGM_FILE, "rb") as f:
    bgm_data = f.read()

# Base64 인코딩
print("Encoding to base64...")
bgm_base64 = base64.b64encode(bgm_data).decode("utf-8")

# 데이터 URI 생성
data_uri = f"data:audio/webm;base64,{bgm_base64}"

print(f"Base64 size: {len(bgm_base64):,} characters")
print(
    f"Estimated HTML size: {len(bgm_base64) + 50000:,} bytes (~{(len(bgm_base64) + 50000) // 1024 // 1024}MB)"
)

# HTML 파일 읽기
print(f"Reading {OUTPUT_FILE}...")
with open(OUTPUT_FILE, "r", encoding="utf-8") as f:
    html_content = f.read()

# 기존 BGM src 찾기 및 교체
# Support either a plain file reference or an existing data URI
import re
pattern_file = re.compile(r"bgm\.src = 'bgm\.webm';")
pattern_data = re.compile(r"bgm\.src = 'data:audio/webm;base64,[^']+';")
new_bgm_line = f"bgm.src = '{data_uri}';"

if pattern_file.search(html_content):
    html_content = pattern_file.sub(new_bgm_line, html_content)
    print("Replaced plain file reference with embedded data URI")
elif pattern_data.search(html_content):
    html_content = pattern_data.sub(new_bgm_line, html_content)
    print("Updated existing embedded data URI with new one")
else:
    print("Warning: Could not find any matching BGM src line")

# 수정된 HTML 저장
with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"Done! Updated {OUTPUT_FILE}")
