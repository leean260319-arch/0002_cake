# SuperClaude Entry Point (Minimal)

## SuperClaude 가이드 (v/guide/)

SuperClaude 상세 가이드는 아래 파일 참조:
- v/guide/sc_commands.md - 명령어 참조
- v/guide/sc_flags.md - 플래그 참조
- v/guide/sc_principles.md - 개발 원칙
- v/guide/sc_mcp.md - MCP 서버 참조
- v/guide/sc_personas.md - 페르소나 참조

## PRD 참조 규칙
- 프로젝트 진행 시 항상 doc/d0001_prd.md 참고

## 디버깅 규칙
- 에러/디버깅: doc/d0004_todo.md "디버깅" 섹션
- 해결된 이슈: doc/d0010_history.md

---

## oais 스킬 (v/oais*.md)

프로젝트 특화 워크플로우 스킬. 문서(d0001~d0010)와 연동.

### 핵심 개발 스킬
| 스킬 | 용도 |
|------|------|
| `oaisprd` | PRD 생성, clarify (모호성 해소) |
| `oaisplan` | 구현 계획 생성 (d0002) |
| `oaisdev` | TDD 기반 개발 |
| `oaistest` | 통합 테스트, checklist |
| `oaischeck` | 코드 에러 체크 |
| `oaisfix` | 코드 오류 수정 |
| `oaiscommit` | Git 커밋 + 이력 정리, github |

### 모듈/DB 스킬
| 스킬 | 용도 |
|------|------|
| `oaislib` | oais 모듈 수정/최적화 |
| `oaisdb` | DB 수정, 설계, 마이그레이션 |

### 문서/환경 스킬
| 스킬 | 용도 |
|------|------|
| `oaisdoc` | 문서 자동화 |
| `oaisenv` | 환경 현황 (d0009) |
| `oaishistory` | 이력 관리 (d0010) |
| `oaistodo` | TODO 관리 (d0004) |
| `oaisuser` | 사용자 관리 (d0008) |

### 실행/유틸 스킬
| 스킬 | 용도 |
|------|------|
| `oaisrun` | 프로젝트 실행 |
| `oaisstreamlit` | Streamlit 앱 |
| `oaisuv` | uv 패키지 관리 |
| `oaisbatch` | 배치 작업 |
| `oaiscontext` | 서브프로젝트 컨텍스트 |

### 콘텐츠 생성 스킬
| 스킬 | 용도 |
|------|------|
| `oaisppt` | PPT 생성 |
| `oaisword` | Word 문서 |
| `oaisbook` | 도서 요약 |
| `oaispaper` | 논문 분석 |
| `oaisreport` | 리포트 생성 |
| `oaissurvey` | 설문 분석 |

### 메타 스킬
| 스킬 | 용도 |
|------|------|
| `oaisstart` | 세션 시작 |
| `oaisstop` | 세션 종료 |
| `oaishelp` | 도움말 |
| `oaisskill` | 스킬 관리 |
| `oaissync` | 동기화 |
| `oaiscommand` | 명령어 관리 |
| `oaisaddtodo` | TODO 추가 |

---

## 범용 명령어 (v/command/)

SuperClaude 범용 명령어. MCP/페르소나 연동.

| 명령어 | 용도 | 관련 oais |
|--------|------|-----------|
| `analyze` | 코드 분석 | oaischeck |
| `improve` | 코드 개선 | oaisfix |
| `test` | 테스트 실행/생성 | oaistest |
| `implement` | 기능 구현 | oaisdev |
| `build` | 프로젝트 빌드 | oaisdev, oaisrun |
| `design` | 시스템 설계 | oaisprd, oaisplan |
| `workflow` | 워크플로우 생성 | oaisplan |
| `task` | 태스크 관리 | oaistodo, oaisplan |
| `git` | Git 작업 | oaiscommit |
| `document` | 문서화 | oaisdoc |
| `cleanup` | 코드 정리 | oaislib |
| `troubleshoot` | 문제 해결 | oaischeck, oaisfix |
| `explain` | 설명 생성 | - |
| `estimate` | 추정 | - |
| `spawn` | 에이전트 생성 | - |
| `load` | 컨텍스트 로드 | - |
| `index` | 명령어 인덱스 | - |

---

## 에이전트 (v/agent/)

전문화된 서브에이전트.

### 코드 분석/리뷰
| 에이전트 | 용도 |
|----------|------|
| `python-code-reviewer` | Python 코드 리뷰 |
| `code-error-checker` | 코드 에러 체크 |
| `codebase_investigator` | 코드베이스 조사 |
| `streamlit-code-reviewer` | Streamlit 코드 리뷰 |

### 태스크 실행
| 에이전트 | 용도 |
|----------|------|
| `task-executor` | 태스크 실행 |
| `task-checker` | 태스크 검증 |
| `oaisqa` | 품질 분석 |

### Streamlit 개발
| 에이전트 | 용도 |
|----------|------|
| `streamlit-page-planner` | 페이지 계획 |
| `streamlit-page-designer` | 페이지 설계 |
| `streamlit-implementer` | 구현 |

### 웹/프론트엔드
| 에이전트 | 용도 |
|----------|------|
| `frontend-developer` | 프론트엔드 개발 |
| `web-design-expert` | 웹 디자인 |
| `oaiswebdesigner` | 웹 디자이너 |
| `oais-web-test-orchestrator` | 웹 테스트 |

### 데이터/AI
| 에이전트 | 용도 |
|----------|------|
| `data-analyst` | 데이터 분석 |
| `data-engineer` | 데이터 엔지니어링 |
| `data-scientist` | 데이터 사이언스 |
| `ai-engineer` | AI 엔지니어링 |
| `jupyter-specialist` | Jupyter 전문가 |

### 연구/콘텐츠
| 에이전트 | 용도 |
|----------|------|
| `academic-researcher` | 학술 연구 |
| `translator` | 번역 |
| `img-extract` | 이미지 추출 |
| `oaisppt-agent` | PPT 생성 |
