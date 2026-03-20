# oaisskill - 스킬 최적화 검증 + 파일 관리

## 문서 이력 관리

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| v02 | 2026-02-26 | 파일 관리 기능 추가 (문서/pen 파일 명명 규칙) |
| v01 | 2026-01-25 | 초기 작성 |

> 공통: `v/guide/common_guide.md` | 에이전트 참조: `agents.md`

---

## 1. 개요

`v/oais*.md` 스킬 파일들이 서브에이전트 위임 및 명령어 활용을 최적화하고 있는지 검증/개선하는 스킬.

**검증 항목**:
1. `v/agent/` 서브에이전트 적절한 활용 여부
2. `v/command/` 명령어 적절한 활용 여부

---

## 2. 서브명령어

| 명령어 | 설명 | 출력 |
|--------|------|------|
| `oaisskill status` | 서브명령어 목록, 스킬 현황, 최적화 요약 | - |
| `oaisskill version` | 스킬 버전 정보 (v02) | 터미널 |
| `oaisskill validate` | 현재 상황 검토 후 최적안 제안 | 개선 권장사항 |
| `oaisskill run` | 자동 최적화 수행 (1,2번 항목 적용) | 수정된 스킬 파일 |
| `oaisskill run [스킬명]` | 특정 스킬만 최적화 | 수정된 스킬 파일 |

---

## 3. 파일 관리 규칙

### 3.1 문서 (.md) 명명 규칙

| 스킬 | 문서 번호 | 예시 |
|------|----------|------|
| oaispencil | d0020 | d0020_pencil.md |
| oaisprd | d0010 | d0010_prd.md |
| oaisplan | d0020 | d0020_plan.md |
| oaisdoc | d0030 | d0030_doc.md |

**형식**: `d{NNNN}_{스킬명}.md`

### 3.2 Pen 파일 (.pen) 명명 규칙

| 용도 | 형식 | 예시 |
|------|------|------|
| UI 디자인 | ui{NNNN}_pen.pen | ui001_pencil.pen |
| 페이지 디자인 | ui{NNNN}_page{N}_pen.pen | ui001_page1_pencil.pen |
| 컴포넌트 | ui{NNNN}_comp{N}_pen.pen | ui001_comp1_button.pen |

**형식**: `ui{NNNN}_{식별자}_pen.pen`

### 3.3 파일 관리 워크플로우

```
[oaispencil 작업 시작]
     │
     ▼
1. 문서 번호 확인 (d0020)
     │
     ▼
2. 문서 생성/업데이트 (d0020_pencil.md)
     │
     ▼
3. Pen 파일 명명 (ui001_pencil.pen)
     │
     ▼
4. 디자인 작업 완료
     │
     ▼
5. 문서에 디자인 결과 기록
```

---

## 4. 검증 기준

### 4.1 서브에이전트 위임 검증

**원칙**: 단일 에이전트 작업보다 멀티 에이전트 병렬 처리 우선

**검증 항목**:

| 체크 | 기준 | 권장 |
|------|------|------|
| 병렬 처리 | 독립 작업이 2개 이상인가? | `Task(run_in_background=true)` 활용 |
| 적절한 위임 | 작업 유형에 맞는 에이전트 사용? | 아래 매핑 테이블 참조 |
| 과도한 위임 | 단순 작업에 불필요한 위임? | 직접 처리 권장 |

**작업-에이전트 매핑**:

| 작업 유형 | 권장 에이전트 | 비고 |
|----------|---------------|------|
| 코드 구현/수정 | `task-executor` | 기능 구현, 버그 수정 |
| Python 리뷰 | `python-code-reviewer` | 품질/성능/버그 검토 |
| 구현 검증 | `task-checker` | 완료 작업 QA |
| 품질/중복 분석 | `oaisqa` | 중복 감지, 의존성 분석 |
| 에러 분석 | `code-error-checker` | 에러 메시지 분석 |
| E2E 웹 테스트 | `oais-web-test-orchestrator` | Playwright 테스트 |
| 데이터 분석 | `data-analyst` | 통계, 트렌드 |
| Streamlit 구현 | `streamlit-implementer` | UI 페이지 구현 |
| 웹 디자인 | `web-design-expert` | Bootstrap 기반 UI |
| 학술 연구 | `academic-researcher` | 논문/문헌 분석 |
| 번역 | `translator` | 다국어 번역 |
| PPT 생성 | `oaisppt-agent` | 프레젠테이션 |

### 4.2 명령어 활용 검증

**원칙**: `v/command/` 명령어로 표준화된 워크플로우 활용

---

## 5. 워크플로우

### 5.1 validate 워크플로우

```
1. v/oais*.md 파일 목록 수집
   ↓
2. 각 스킬 파일 분석 (병렬)
   - 서브에이전트 사용 현황 추출
   - 명령어 참조 현황 추출
   ↓
3. 최적화 기회 식별
   - 위임 가능하나 직접 처리 중인 작업
   - 활용 가능하나 미사용 중인 명령어
   - 병렬화 가능하나 순차 처리 중인 작업
   ↓
4. 개선 권장사항 출력
```

### 5.2 run 워크플로우

```
1. validate 워크플로우 실행
   ↓
2. 개선 항목별 수정 계획 생성
   ↓
3. 스킬 파일 수정 (병렬)
   - 에이전트 위임 섹션 추가/수정
   - 명령어 연동 섹션 추가/수정
   - 워크플로우 병렬화 적용
   ↓
4. 수정 결과 검증
   ↓
5. 변경 사항 요약 출력
```

---

## 6. 출력 형식

### 6.1 validate 출력

```markdown
# oaisskill validate 결과

## 분석 대상: N개 스킬

## 개선 권장사항

### oaischeck.md
- [에이전트] oaisqa 추가 권장 (품질 분석 병렬화)
- [명령어] test 연동 추가 권장
```

### 6.2 run 출력

```markdown
# oaisskill run 결과

## 수정된 스킬: N개

| 스킬 | 변경 내용 |
|------|----------|
| oaischeck.md | 에이전트 병렬화, 명령어 연동 추가 |

완료: v/oaischeck.md 업데이트됨
```

---

## 7. 서브에이전트 활용

| 단계 | 에이전트 | 역할 | 병렬 |
|------|----------|------|:----:|
| 스킬 분석 | `Explore` | 파일 탐색, 패턴 추출 | O |
| 최적화 검토 | `oaisqa` | 중복/누락 분석 | O |
| 파일 수정 | `task-executor` | 스킬 파일 수정 | O |
| 검증 | `task-checker` | 수정 결과 검증 | - |

---

## 8. 관련 문서

| 문서 | 용도 |
|------|------|
| `agents.md` | 에이전트 검색 경로, 역할, 위임 규칙 |
| `v/agent/*.md` | 서브에이전트 정의 |
| `v/command/*.md` | 명령어 정의 |
| `v/guide/common_guide.md` | 에이전트 활용 원칙 |

---

## 9. 예시

### 파일 관리 예시

```bash
# oaispencil 작업 시 생성되는 파일들
doc/d0020_pencil.md    # 디자인 문서
ui/ui001_pencil.pen    # Pen 파일
```

### validate 실행

```bash
oaisskill validate
```

### run 실행

```bash
oaisskill run oaischeck
```
