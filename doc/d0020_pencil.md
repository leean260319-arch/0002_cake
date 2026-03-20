# 문서번호: d0020 - Pencil 디자인 문서

> Todo Calendar UI Design

---

## 문서 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| v01 | 2026-02-26 | 초기 작성 |

---

## 1. 프로젝트 개요

### 1.1 기본 정보

| 항목 | 내용 |
|------|------|
| 프로젝트명 | Todo Calendar |
| 유형 | Streamlit 웹 앱 |
| 기반 문서 | d0001_prd.md, d0002_plan.md |
| 디자인 도구 | Pencil MCP |

---

## 2. UI 설계

### 2.1 화면 목록

| 화면 | ID | 설명 |
|------|-----|------|
| 메인 화면 | main | 달력 + Todo 목록 |
| Add Todo 팝업 | add_todo | 새 Todo 추가 폼 |
| Edit Todo 팝업 | edit_todo | Todo 수정 폼 |
| Delete Confirm | delete_confirm | 삭제 확인 팝업 |

### 2.2 스타일

| 속성 | 값 |
|------|-----|
| 스타일 가이드 | Scandinavian Minimal |
| 배경색 | #FAF8F5 (warm cream) |
| 카드 배경 | #FFFFFF |
| 액센트 색상 | #7C9082 (sage green) |
| 둥근 모서리 | 20px |
| 폰트 | Fraunces (헤드라인) + Inter (본문) |

---

## 3. 화면 상세

### 3.1 메인 화면 (main)

**구성:**
- 헤더: 앱 제목 + 월 네비게이션 (◀/▶)
- 달력: 요일 헤더 + 날짜 셀
- Todo 섹션: 선택된 날짜의 Todo 목록
- Add 버튼: 새 Todo 추가

### 3.2 Add Todo 팝업 (add_todo)

**구성:**
- 헤더: 제목 + 닫기 버튼
- 폼: 제목 입력, 메모 입력
- 버튼: 취소, 추가

### 3.3 Edit Todo 팝업 (edit_todo)

**구성:**
- 헤더: 제목 + 닫기 버튼
- 폼: 제목 수정, 메모 수정
- 버튼: 취소, 저장

### 3.4 Delete Confirm (delete_confirm)

**구성:**
- 헤더: 제목 + 닫기 버튼
- 메시지: 삭제 확인 문구
- 버튼: 취소, 삭제

---

## 4. 파일 목록

| 파일 | 경로 |
|------|------|
| Pen 파일 | ui/ui001_pencil.pen |
| 스타일 가이드 | Pencil MCP 내장 |

---

## 5. 참고 문서

| 문서 | 용도 |
|------|------|
| d0001_prd.md | 프로젝트 요구사항 |
| d0002_plan.md | 구현 계획 |
| v/oaispencil.md | Pencil 스킬 가이드 |

---

## 문서 종료
