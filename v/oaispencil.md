# oaispencil - Pencil MCP 디자인 스킬 (v11)

## 문서 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| v11 | 2026-02-28 | 실전 경험 + MCP 스키마 분석 기반 전면 재작성 - 토큰 절약, 노드 탐색, 겹침 방지, C()→U() 버그 수정 |
| v10 | 2026-02-28 | Pen-design 스킬 기반 재작성, 바인딩 규칙, 자동 프롬프트 변환 |
| v09 | 2026-02-27 | 커뮤니티 오류 방지 노하우 추가 |

---

## 0-1. PRD/Plan 문서 해석 원칙 (필독)

> **PRD와 Plan의 텍스트 도안은 "레이아웃 구도"만 참고하고, 실제 디자인 요소로 창의적으로 소화한다.**

### 텍스트 도안을 글자 그대로 구현하지 않는다

PRD/Plan 문서에는 다음과 같은 텍스트 도안이 자주 등장한다:

```
┌─────────────────────────┐
│ [로고]    [메뉴] [버튼] │
├─────────────────────────┤
│ 사이드바 │   본문 영역  │
│  - 항목1 │   카드 카드  │
│  - 항목2 │   카드 카드  │
└─────────────────────────┘
```

이 도안에서 읽어야 할 것과 무시해야 할 것:

| 텍스트 도안 요소 | 해석 방법 |
|----------------|-----------|
| 박스 구조 (`┌─┐`) | 레이아웃 영역 구분 → frame 배치 구도로 참고 |
| 대괄호 레이블 (`[버튼]`, `[로고]`) | 해당 위치에 적절한 컴포넌트 배치 (`ref: "ZETEA"` 등) |
| 텍스트 위치/크기 힌트 | 대략적인 비율/계층 구조만 참고 |
| 특수문자 선(`│`, `─`, `┤`) | **무시** — 시각적 구분선일 뿐, 실제 stroke로 구현 여부는 디자인 판단 |
| 나열된 항목 (`- 항목1`) | 컴포넌트 인스턴스의 개수/반복 구조로 해석 |

### 올바른 해석 워크플로우

```
[PRD/Plan 텍스트 도안 수신]
         ↓
1. 구도 파악: 몇 개 영역? 어떤 계층? (사이드바+본문? 헤더+그리드?)
         ↓
2. 컴포넌트 매핑: 각 영역에 어떤 디자인 컴포넌트가 적합한가?
   - [버튼] → ref: "ZETEA" (Button/Default)
   - [카드] → ref: "ERkuB" (Card)
   - [사이드바] → ref: "d5ZTS" (Sidebar)
   - [테이블] → ref: "pPOgy" (Table)
         ↓
3. 디자인 시스템 변수 적용: fill, gap, padding → $-- 변수로
         ↓
4. 텍스트 도안의 "느낌"은 버리고, 컴포넌트의 "완성도"로 구현
```

### 금지 패턴 vs 권장 패턴

```javascript
// ❌ 금지 - 텍스트 도안을 그대로 pixel 단위로 옮기려는 시도
header=I(frame, {type:"frame", width:800, height:48})  // PRD에 "헤더 48px" 적혀있다고 그대로
I(header, {type:"text", content:"[로고]", fill:"#FFF"}) // 레이블 텍스트를 그대로 출력

// ✅ 권장 - 구도만 참고, 컴포넌트로 소화
header=I(frame, {type:"frame", layout:"horizontal",
  justifyContent:"space_between", alignItems:"center",
  width:"fill_container", padding:[0,24]})
logo=I(header, {type:"text", content:"LUNARES",
  fill:"$--foreground", fontSize:20, fontWeight:"700"})
btn=I(header, {type:"ref", ref:"ZETEA"})  // 실제 버튼 컴포넌트
```

### 핵심 원칙 요약

- **구도** → 그대로 참고 (영역 배치, 계층, 좌우/상하 구분)
- **수치** → 유연하게 해석 (비율과 느낌 우선, pixel 집착 금지)
- **레이블** → 적합한 컴포넌트로 대체 (텍스트 그대로 넣지 않음)
- **스타일** → 디자인 시스템 변수($--)와 컴포넌트로 완성도 확보

---

## 0-2. 자연어 → 연산 매핑 테이블

> 사용자 자연어 요청을 받으면 아래 테이블에서 패턴을 찾아 즉시 적용한다.
> 에이전트는 이 테이블을 기준으로 해석하며, 추가 탐색 없이 바로 연산을 구성한다.

---

### A. 화면/프레임 생성

| 사용자 표현 | 도구 | 연산 |
|------------|------|------|
| "화면 만들어", "페이지 추가", "새 프레임" | find_empty_space → batch_design | `frame=I("document",{type:"frame",x:X,y:Y,width:1440,height:900,fill:"$--background",placeholder:true})` |
| "~옆에 화면 만들어" | find_empty_space(direction:"right") → batch_design | 위와 동일, x 좌표는 find_empty_space 결과 사용 |
| "모바일 화면" | find_empty_space → batch_design | width:390, height:844 |
| "다크모드 화면" | batch_design | `{fill:"$--background",theme:{"Mode":"Dark"}}` |
| "라이트모드 화면" | batch_design | `{fill:"$--background",theme:{"Mode":"Light"}}` |

---

### B. 레이아웃 구조

| 사용자 표현 | 해석 | 연산 |
|------------|------|------|
| "사이드바 + 본문" | 수평 2분할 | `I(frame,{layout:"horizontal"})` → sidebar(width:280) + main(width:"fill_container") |
| "헤더 + 콘텐츠" | 수직 2분할 | `I(frame,{layout:"vertical"})` → header(height:64) + content(height:"fill_container") |
| "가로로 나란히" | horizontal flex | `{layout:"horizontal",gap:16}` |
| "세로로 쌓아" | vertical flex | `{layout:"vertical",gap:16}` |
| "가운데 정렬" | center both | `{justifyContent:"center",alignItems:"center"}` |
| "오른쪽 정렬" | end justify | `{justifyContent:"end"}` |
| "균등 배분" | space between | `{justifyContent:"space_between"}` |
| "꽉 채워", "늘려" | fill container | `{width:"fill_container"}` 또는 `{height:"fill_container"}` |
| "내용에 맞게" | fit content | `{width:"fit_content"}` |
| "여백 줘" | padding | `{padding:24}` 또는 `{padding:[상하,좌우]}` |
| "간격 줘", "틈 줘" | gap | `{gap:16}` |

---

### C. 컴포넌트 매핑 (디자인 시스템 우선)

| 사용자 표현 | 컴포넌트 ID | 연산 |
|------------|------------|------|
| "버튼", "확인 버튼" | ZETEA | `I(parent,{type:"ref",ref:"ZETEA"})` |
| "외곽선 버튼" | 4x7RU | `I(parent,{type:"ref",ref:"4x7RU"})` |
| "위험 버튼", "삭제 버튼" | ftEoU | `I(parent,{type:"ref",ref:"ftEoU"})` |
| "카드" | ERkuB | `card=I(parent,{type:"ref",ref:"ERkuB",width:360})` |
| "사이드바" | d5ZTS | `sidebar=I(frame,{type:"ref",ref:"d5ZTS",height:"fill_container"})` |
| "사이드바 제목", "섹션 제목" | h12kK | `t=I(sidebar+"/NvL81",{type:"ref",ref:"h12kK"})` → `U(t+"/b8JIN",{content:"제목"})` |
| "활성 메뉴 항목" | dOLzc | `item=I(sidebar+"/NvL81",{type:"ref",ref:"dOLzc"})` → `U(item+"/TXca3",{content:"항목명"})` → `U(item+"/xGT5g",{iconFontName:"아이콘명"})` |
| "비활성 메뉴 항목", "메뉴 항목" | X6nwq | 위와 동일, ref:"X6nwq" |
| "테이블", "목록 표" | pPOgy | `table=I(parent,{type:"ref",ref:"pPOgy",width:"fill_container"})` |
| "테이블 행 추가" | T73Cd+uKYIj | 섹션 6 테이블 패턴 참조 |
| "테이블 헤더" | tbrR4 | `h=I(headerRow,{type:"ref",ref:"tbrR4"})` → `U(h+"/XGc4z",{content:"컬럼명"})` |
| "검색창" | T5yK2 | `I(parent,{type:"ref",ref:"T5yK2"})` |
| "검색창(채움)" | Zksub | `I(parent,{type:"ref",ref:"Zksub"})` |
| "페이지네이션" | 9PVw5 | `I(parent,{type:"ref",ref:"9PVw5"})` |
| "성공 뱃지", "New 뱃지" | 7KC5U | `I(cell,{type:"ref",ref:"7KC5U",descendants:{"AWwyf":{content:"New"}}})` |
| "활성 뱃지", "Active 뱃지" | L8Rgv | `I(cell,{type:"ref",ref:"L8Rgv",descendants:{"glumS":{content:"Active"}}})` |
| "보조 뱃지", "Maintenance" | it00G | `I(cell,{type:"ref",ref:"it00G",descendants:{"izLyj":{content:"Maintenance"}}})` |
| "알림", "경고창" | YZjRF/nIj3a/vbyqV/ITZkn | Error/Success/Warning/Info 선택 |
| "아코디언" | DFcCn(닫힘)/3bQzF(열림) | `I(parent,{type:"ref",ref:"DFcCn"})` |
| "체크박스" | Wxq1C | `I(parent,{type:"ref",ref:"Wxq1C"})` |
| "토글", "스위치" | wk1O8 | `I(parent,{type:"ref",ref:"wk1O8"})` |
| "입력창", "인풋" | gKpi4 | `I(parent,{type:"ref",ref:"gKpi4"})` |
| "선택창", "드롭다운" | XhJWF | `I(parent,{type:"ref",ref:"XhJWF"})` |
| "텍스트 영역" | QFzE8 | `I(parent,{type:"ref",ref:"QFzE8"})` |
| "아바타" | 4AN1p(이미지)/90SQo(텍스트) | `I(parent,{type:"ref",ref:"4AN1p"})` |
| "탭" | Kbr4h | `I(parent,{type:"ref",ref:"Kbr4h"})` |
| "모달", "팝업" | 5JUG0(중앙)/izigX(좌측) | `I(parent,{type:"ref",ref:"5JUG0"})` |
| "툴팁" | xCEfn | `I(parent,{type:"ref",ref:"xCEfn"})` |
| "아이콘" | icon_font | `I(parent,{type:"icon_font",iconFontFamily:"Material Symbols Sharp",iconFontName:"아이콘명",width:24,height:24,fill:"$--foreground"})` |
| "진행바", "프로그레스" | W4YFH | `I(parent,{type:"ref",ref:"W4YFH"})` |

---

### D. 스타일/색상

| 사용자 표현 | 연산 |
|------------|------|
| "배경색 바꿔" | `U(id,{fill:"$--background"})` |
| "다크모드로 바꿔" | `U(id,{theme:{"Mode":"Dark"}})` |
| "라이트모드로 바꿔" | `U(id,{theme:{"Mode":"Light"}})` |
| "테두리 추가" | `U(id,{stroke:{align:"inside",fill:"$--border",thickness:1}})` |
| "둥글게", "모서리 둥글게" | `U(id,{cornerRadius:"$--radius-m"})` 또는 숫자 |
| "그림자 추가" | `U(id,{effect:{type:"shadow",blur:8,offset:{x:0,y:2},color:"#0000001a"}})` |
| "투명하게" | `U(id,{opacity:0.5})` |
| "숨겨", "안 보이게" | `U(id,{enabled:false})` |
| "AI 이미지 넣어" | `G(frameId,"ai","프롬프트 설명")` |

---

### E. 텍스트

| 사용자 표현 | 연산 |
|------------|------|
| "제목 텍스트" | `I(parent,{type:"text",content:"제목",fill:"$--foreground",fontSize:24,fontWeight:"700"})` |
| "본문 텍스트", "설명 텍스트" | `I(parent,{type:"text",content:"내용",fill:"$--foreground",fontSize:14,fontWeight:"normal"})` |
| "보조 텍스트", "작은 텍스트" | `I(parent,{type:"text",content:"내용",fill:"$--muted-foreground",fontSize:12})` |
| "텍스트 내용 바꿔" | `U(textNodeId,{content:"새 내용"})` |
| "줄바꿈 텍스트" | `{textGrowth:"fixed-width",width:"fill_container"}` 추가 |

---

### F. 수정/삭제/이동

| 사용자 표현 | 도구 | 연산 |
|------------|------|------|
| "~를 바꿔", "~를 수정해" | batch_design | `U(nodeId,{변경속성})` |
| "~를 삭제해", "지워" | batch_design | `D(nodeId)` |
| "~를 복사해", "똑같이 만들어" | batch_design | `copy=C("srcId",parent,{descendants:{...}})` |
| "~를 옮겨" | batch_design | `M(nodeId,"newParent",index)` |
| "~로 교체해" | batch_design | `new=R(nodeId,{type:...,})` |

---

### G. 탐색/확인 (저비용 우선)

| 사용자 표현 | 도구 | 비용 |
|------------|------|------|
| "어떻게 생겼어?", "확인해줘" | get_screenshot(nodeId) | 중간 |
| "구조 보여줘", "레이아웃 확인" | snapshot_layout(parentId,maxDepth:2) | 낮음 |
| "겹치는 거 있어?" | snapshot_layout(problemsOnly:true) | 최저 |
| "빈 공간 어디야?" | find_empty_space_on_canvas | 최저 |
| "변수 뭐 있어?" | get_variables() | 낮음 |
| "컴포넌트 뭐 있어?" | get_editor_state → Reusable Components 목록 | 낮음 |
| "노드 ID 찾아줘" | snapshot_layout(maxDepth:0) + get_screenshot | 낮음 |

---

### H. 반복 패턴 (여러 개 생성)

| 사용자 표현 | 전략 |
|------------|------|
| "카드 4개", "버튼 3개" | batch_design 1회에 모두 I() 연산으로 처리 (루프 없음) |
| "같은 행 여러 개" | 부모에 `layout:"horizontal",gap:16` 후 자식 I() 반복 |
| "테이블 행 여러 개" | row=I(table,T73Cd) → 셀 I() × n 패턴 반복 |
| "기존 항목 복사해서 추가" | `C("srcRow",parent,{descendants:{텍스트ID:{content:"새값"}}})` |

---

### I. 자주 쓰는 아이콘명 (Material Symbols Sharp)

| 용도 | iconFontName |
|------|-------------|
| 대시보드 | `dashboard` |
| 로켓/우주 | `rocket_launch` |
| 설정 | `settings` |
| 분석 | `bar_chart` |
| 검색 | `search` |
| 추가 | `add` |
| 삭제 | `delete` |
| 편집 | `edit` |
| 사용자 | `person` |
| 홈 | `home` |
| 알림 | `notifications` |
| 체크 | `check_circle` |
| 경고 | `warning` |
| 정보 | `info` |
| 지도/탐색 | `explore` |
| 렌치/수리 | `build` |

---

## 0. 빠른 참조 (Quick Reference)

```
[세션 시작]          get_editor_state(include_schema: false)
[빈 공간 찾기]       find_empty_space_on_canvas  OR  snapshot_layout(maxDepth:1)
[구조 확인]          snapshot_layout(parentId, maxDepth:2)
[시각 확인]          get_screenshot(nodeId)
[변수 확인]          get_variables()
[설계 실행]          batch_design(operations) ← 최대 20개
[노드 탐색 필요시]   → 섹션 4 참조 (batch_get 없이!)
```

---

## 1. 도구 비용표 (토큰 절약의 핵심)

> **원칙: 비싼 도구는 최대한 늦게, 최대한 적게 사용**

| 도구 | 비용 | 반환 크기 | 사용 지침 |
|------|------|----------|-----------|
| `snapshot_layout(problemsOnly:true)` | 최저 | 문제 노드만 | 겹침 확인 전용 |
| `find_empty_space_on_canvas` | 최저 | 좌표값만 | 새 프레임 배치 전 필수 |
| `snapshot_layout(maxDepth:0~2)` | 낮음 | 소 (JSON) | 구조 파악 |
| `get_variables` | 낮음 | 소 | 변수 필요시 |
| `get_editor_state(include_schema:false)` | 낮음 | 소 (truncated) | 세션 시작시만 |
| `batch_design` (20개 이하) | 중간 | 연산수 비례 | 20개 이하 준수 |
| `get_screenshot` | 중간 | 이미지 데이터 | 최종 검증시만 |
| `get_guidelines` | 중간 | 중 | 필요시만 |
| `batch_get(readDepth:1~2, parentId 지정)` | 높음 | 범위 제한됨 | 부득이시 parentId로 범위 한정 |
| **`batch_get(patterns, readDepth높음)`** | **최고** | **3~6MB+** | **최후 수단, 1회만** |

### batch_get 절약 규칙

```
❌ 금지: 노드 탐색마다 batch_get 반복 호출
❌ 금지: readDepth > 3 (컨텍스트 폭발)
✅ 허용: parentId 지정으로 범위 한정
✅ 허용: 컴포넌트 탐색 시 resolveInstances:true로 한 번에 처리
✅ 허용: 1회 호출 후 결과 파일 저장 → grep/dd로 반복 재사용
```

### batch_get 고급 옵션

```javascript
// 슬롯 ID 자동 발견 (ref 완전 펼치기)
batch_get({
  nodeIds: ["componentInstanceId"],
  resolveInstances: true,   // ref 노드를 완전히 펼쳐서 실제 ID 경로 반환
  readDepth: 2
})
// → 반환된 ID path를 batch_design의 U()에 바로 사용 가능

// 특정 프레임 내부만 검색 (범위 한정)
batch_get({
  parentId: "frameId",       // 이 프레임 내부로 검색 범위 제한
  patterns: ["name패턴"],
  readDepth: 1
})

// 테마 변수 실제값 확인
batch_get({
  nodeIds: ["nodeId"],
  resolveVariables: true    // $--primary 같은 변수의 실제 색상값 반환
})
```

---

## 2. 핵심 설계 원칙 (Mandatories)

### R1. 바인딩 이름 필수
```javascript
// ✅ 올바름
mainFrame=I("document", {type:"frame", name:"main", width:800, height:600})

// ❌ 금지 - id 수동 설정
I(parent, {id: "myFrame", ...})
```

### R2. 플렉스박스 우선
```javascript
// 자식이 있을 때: fill_container / fit_content 우선
{layout: "vertical", gap: 16, padding: 24}
{width: "fill_container"}   // 부모가 flex일 때만 유효
{width: "fit_content(200)"} // flex 컨테이너에만 유효

// 절대 좌표는 최상위 프레임 배치 또는 layout:"none" 부모의 자식에만
{layout: "none"}  // 자식들이 x,y 사용 가능
```

### R3. Placeholder 규칙 (필수)
```
1. 작업 시작 → U(frameId, {placeholder: true})
2. 작업 진행 중 유지
3. 작업 완료 → U(frameId, {placeholder: false})
→ 미완성 프레임이 화면에 렌더링되는 것을 방지
```

### R4. 텍스트 기본값
```javascript
// 텍스트는 반드시 fill 속성 설정 (없으면 invisible)
{type:"text", content:"제목", fill:"$--foreground", fontSize:14}
```

### R5. 컴포넌트 우선 (디자인 시스템 있을 때)
```javascript
// 직접 만들기보다 기존 컴포넌트 ref 사용
{type:"ref", ref:"ZETEA"}  // Button/Default
{type:"ref", ref:"ERkuB"}  // Card
{type:"ref", ref:"d5ZTS"}  // Sidebar
```

---

## 3. 3단계 워크플로우

### Phase 1: 탐색 (Explore)
```
get_editor_state(include_schema: false)
  → 열린 파일, 선택된 노드, 최상위 노드 목록 확인
  → include_schema: true 는 첫 작업시 1회만

snapshot_layout(maxDepth: 0)          ← 최상위 노드 위치만 (최소 비용)
  → 모든 최상위 노드 ID + x, y, width, height 확인

find_empty_space_on_canvas(direction:"right", width:1440, height:900)
  → 새 화면 배치 좌표 자동 결정 (수동 계산 불필요)
```

### Phase 2: 설계 (Design)
```
[작업 시작]
U(targetFrame, {placeholder: true})

[구조 파악 필요시 - get_screenshot 우선]
get_screenshot(nodeId)                         ← 시각 확인 (저렴)
snapshot_layout(parentId, maxDepth:2~3)        ← 구조 파악

[컴포넌트 슬롯 ID 필요시]
→ 섹션 6 레지스트리 먼저 확인
→ 없으면 batch_get(resolveInstances:true) 로 1회 탐색

[설계 실행 - 최대 20 ops]
batch_design(operations)

[겹침 확인 - 매우 저렴]
snapshot_layout(problemsOnly: true)
```

### Phase 3: 검증 (Verify)
```
get_screenshot(frameId)          ← 최종 시각 검증 (이미지 비용 감수)
U(frameId, {placeholder: false}) ← placeholder 해제 (반드시!)
```

---

## 4. 노드 탐색 전략 (batch_get 없이!)

### 4-1. 이름으로 프레임 찾기
```
Step 1: snapshot_layout(maxDepth:1)
  → 모든 최상위 노드의 ID + 좌표 확인

Step 2: get_screenshot(candidate_id)
  → 후보 노드를 시각적으로 확인하여 일치하는지 검증

Step 3: 좌표로 추론
  → 동일한 y좌표의 프레임들이 나란히 → 같은 "단계" 의 프레임
```

### 4-2. batch_get 결과 파일 검색 (부득이하게 호출한 경우)

batch_get은 결과가 너무 클 때 자동으로 파일에 저장됨. 그 파일을 재사용:

```bash
# 노드 이름으로 바이트 오프셋 찾기
grep -bo "NodeName" /path/to/output.txt

# 해당 위치 전후 500바이트 추출
dd if=/path/to/output.txt bs=1 skip=OFFSET count=500

# 예시: "Step 1 Frame" 찾기
grep -bo "Step 1 Frame" output.txt
# → 165619: Step 1 Frame
dd if=output.txt bs=1 skip=165400 count=400
# → "id":"cOnQP"... 발견!
```

**중요:** batch_get 결과 파일은 세션 내내 재사용. 반복 호출 금지.

### 4-3. 컴포넌트 내부 슬롯 ID 찾기

기존에 사용된 instance의 descendants를 읽으면 슬롯 ID를 알 수 있음:

```bash
# 기존 인스턴스에서 descendants 패턴 검색
grep -bo '"descendants"' output.txt
dd if=output.txt bs=1 skip=OFFSET count=300
# → {"descendants":{"AWwyf":{"content":"New"}}, "ref":"7KC5U"} 발견
# → 7KC5U 컴포넌트의 텍스트 슬롯 ID = AWwyf
```

---

## 5. 좌표/배치 전략 (겹침 방지)

### 5-1. 새 최상위 프레임 배치

```
1. find_empty_space_on_canvas(direction:"right", width:TARGET_W, height:TARGET_H)
   → 권장 x, y 반환

2. 또는 snapshot_layout(maxDepth:1)로 수동 계산:
   기존 가장 오른쪽 프레임의 x + width + gap(200) = 새 x
```

### 5-2. 자식 노드 배치

```
플렉스 레이아웃 사용 시: x, y 무시 → gap/padding/justifyContent 활용
절대 레이아웃 사용 시: snapshot_layout으로 기존 자식 위치 확인 후 배치
```

### 5-3. 배치 전 체크리스트

```
[ ] 부모 프레임의 layout 타입 확인 (flex vs none)
[ ] 기존 자식들의 끝 좌표 확인 (snapshot_layout)
[ ] fill_container vs 고정값 선택
[ ] placeholder: true 설정
```

---

## 6. 컴포넌트 슬롯 레지스트리 (Lunaris Design System)

> 이 레지스트리는 batch_get 없이 컴포넌트를 커스터마이즈할 수 있게 해줌

### 사이드바 (d5ZTS)
```javascript
// 주요 슬롯 ID
NvL81  // Sidebar Content (slot - 아이템들 넣는 곳)
MIpaj  // 브랜드명 텍스트 ("LUNARES")
uiUgV  // Footer 사용자명 ("Joe Doe")
eUcmA  // Footer 이메일 ("joe@acmecorp.com")
3F5am  // Sidebar Footer 영역

// 사용 예시
sidebar=I("document", {type:"ref", ref:"d5ZTS", height:900})
U(sidebar+"/MIpaj", {content:"MY APP"})
// NvL81 slot에 아이템 추가
navTitle=I(sidebar+"/NvL81", {type:"ref", ref:"h12kK"})
U(navTitle+"/b8JIN", {content:"NAVIGATION"})
```

### 사이드바 아이템 (dOLzc / X6nwq)
```javascript
xGT5g  // 아이콘 (iconFontName 커스터마이즈)
TXca3  // 아이템 레이블 텍스트
b8JIN  // Section Title 텍스트 (h12kK 내부)

// Active 아이템 예시
item=I(sidebar+"/NvL81", {type:"ref", ref:"dOLzc"})
U(item+"/TXca3", {content:"Dashboard"})
U(item+"/xGT5g", {iconFontName:"dashboard"})

// Default 아이템 예시
item=I(sidebar+"/NvL81", {type:"ref", ref:"X6nwq"})
U(item+"/TXca3", {content:"Fleet"})
U(item+"/xGT5g", {iconFontName:"rocket_launch"})
```

### 레이블 (상태 뱃지)
```javascript
7KC5U  // Label/Success (New) → 텍스트 슬롯: AWwyf
L8Rgv  // Label/Orange (Active) → 텍스트 슬롯: glumS
it00G  // Label/Secondary (Maintenance) → 텍스트 슬롯: izLyj
rjvI1  // Label/Violet → 텍스트 슬롯: (탐색 필요)

// 사용 예시
label=I(cell, {type:"ref", ref:"7KC5U", descendants:{"AWwyf":{content:"New"}}})
```

### 테이블 컴포넌트
```javascript
pPOgy  // Table (외부 컨테이너)
T73Cd  // Table Row → ref="T73Cd", width:"fill_container"
uKYIj  // Table Cell → 너비 지정 필요
tbrR4  // Table Column Header → 텍스트 슬롯: XGc4z
yLiVX  // Data Table (헤더+행 포함된 완성형)

// 테이블 행 추가 패턴
row=I("tableNodeId", {type:"ref", ref:"T73Cd", width:"fill_container"})
cell1=I(row, {type:"ref", ref:"uKYIj", width:160})
I(cell1, {type:"ref", ref:"7KC5U", descendants:{"AWwyf":{content:"New"}}})
cell2=I(row, {type:"ref", ref:"uKYIj", width:240})
I(cell2, {type:"text", content:"Rover Name", fill:"$--foreground", fontSize:14})
```

### 카드 (ERkuB)
```javascript
// Card: fill:"$--card", layout:"vertical", stroke:{align:"inside",fill:"$--border",thickness:1}
// 자체적으로 자식을 받는 컨테이너형
card=I(parent, {type:"ref", ref:"ERkuB", width:280})
content=I(card, {type:"frame", layout:"vertical", gap:8, padding:24})
```

### 버튼
```javascript
ZETEA  // Button/Default
4x7RU  // Button/Outline
Svd9t  // Button/Ghost
ftEoU  // Button/Destructive
```

### 검색박스
```javascript
Zksub  // Search Box/Filled
T5yK2  // Search Box/Default
```

---

## 7. 테마 (Dark/Light Mode)

```javascript
// 프레임에 테마 설정
U("frameId", {theme: {"Mode": "Dark"}})
U("frameId", {theme: {"Mode": "Light"}})

// 기본 색상 변수 (테마 자동 반영)
$--background      // 배경
$--foreground      // 텍스트
$--card            // 카드 배경
$--border          // 테두리
$--muted           // 음소거 배경
$--muted-foreground // 보조 텍스트
$--sidebar         // 사이드바 배경
$--sidebar-foreground // 사이드바 텍스트
$--primary         // 주색상 (#FF8400)
```

---

## 8. batch_design 연산 가이드

| Op | 문법 | 주의사항 |
|----|------|---------|
| I | `name=I(parent, {...})` | parent: ID 또는 바인딩, "document"는 최상위 |
| U | `U(nodeId, {key:val})` | 인스턴스 자손: `U(inst+"/childId", {...})` |
| C | `copy=C("srcId", parent, {descendants:{...}})` | **descendants를 C()에 함께 지정** |
| R | `new=R("nodeId", {type:..., ...})` | 노드 + 자손 전체 교체 |
| M | `M("nodeId", "newParent", index)` | 이동 |
| D | `D("nodeId")` | 삭제 |
| G | `G(nodeId, "ai", "prompt")` | AI 이미지 생성 |

### [중요] C() 후 U() 절대 금지

```javascript
// ❌ 잘못됨 - C() 후 별도 U() 호출 시 ID 불일치 오류
copy=C("cardComp", container)
U(copy+"/titleText", {content: "새 제목"})   // 오류! 새 ID 할당되어 매핑 실패

// ✅ 올바름 - C()의 descendants에 함께 지정
copy=C("cardComp", container, {
  descendants: {"titleText": {content:"새 제목"}, "subText": {content:"설명"}}
})

// ✅ 올바름 - I()로 삽입 후 바인딩으로 자손 접근
card=I(container, {type:"ref", ref:"ERkuB"})
U(card+"/titleText", {content:"새 제목"})    // I()는 바인딩 유효
```

### 인스턴스 자손 접근 패턴

```javascript
// 단일 레벨 자손
U(instance+"/childId", {content:"텍스트"})

// 중첩 인스턴스 자손 (슬래시로 경로)
U(inst1+"/"+inst2+"/childId", {content:"텍스트"})

// I()로 삽입 후 슬롯에 직접 추가
item=I(instance+"/slotId", {type:"ref", ref:"ComponentId"})

// 자손 비활성화
U(instance+"/childId", {enabled: false})
```

### Copy의 positionDirection (자동 배치)

```javascript
// 복사하면서 빈 공간에 자동 배치
copy=C("srcFrame", "document", {
  positionDirection: "right",   // right, left, top, bottom
  positionPadding: 100          // 기존 노드와의 간격
})
```

### 연산 제한
```
- 1회 batch_design: 최대 20개 연산 (25개 초과 시 롤백 + 재시도 = 이중 비용)
- 바인딩 이름은 batch_design 호출 간 재사용 금지
```

---

## 9. 전체 대시보드 설계 패턴

사이드바 + 메인 콘텐츠 레이아웃:

```javascript
// 1. 빈 공간 찾기
find_empty_space_on_canvas(direction:"right", width:1440, height:900)
// → x=3747, y=-1531 (예시)

// 2. 최상위 프레임 (placeholder)
frame=I("document", {
  type:"frame", name:"Dashboard",
  x:EMPTY_X, y:EMPTY_Y,
  width:1440, height:900,
  layout:"horizontal",
  fill:"$--background",
  theme:{"Mode":"Dark"},
  placeholder:true
})

// 3. 사이드바 (batch 1)
sidebar=I(frame, {type:"ref", ref:"d5ZTS", height:"fill_container"})
U(sidebar+"/MIpaj", {content:"MISSION CTRL"})
navSection=I(sidebar+"/NvL81", {type:"ref", ref:"h12kK"})
U(navSection+"/b8JIN", {content:"NAVIGATION"})
activeItem=I(sidebar+"/NvL81", {type:"ref", ref:"dOLzc"})
U(activeItem+"/TXca3", {content:"Dashboard"})
item2=I(sidebar+"/NvL81", {type:"ref", ref:"X6nwq"})
U(item2+"/TXca3", {content:"Fleet"})
U(item2+"/xGT5g", {iconFontName:"rocket_launch"})

// 4. 메인 콘텐츠 영역 (batch 1 계속)
main=I(frame, {
  type:"frame", name:"main",
  layout:"vertical", gap:24,
  padding:[24,32], width:"fill_container",
  height:"fill_container"
})

// [중간 검증]
get_screenshot(frame_id)

// 5. 헤더 (batch 2)
header=I(main, {type:"frame", layout:"horizontal",
  justifyContent:"space_between", alignItems:"center",
  width:"fill_container", height:56})
title=I(header, {type:"text", content:"Fleet Dashboard",
  fill:"$--foreground", fontSize:24, fontWeight:"700"})
searchBox=I(header, {type:"ref", ref:"T5yK2"})
addBtn=I(header, {type:"ref", ref:"ZETEA"})

// 6. 스탯 카드 (batch 2 계속)
statsRow=I(main, {type:"frame", layout:"horizontal", gap:16, width:"fill_container"})
// 카드 4개 반복...

// [완료]
U(frame_id, {placeholder:false})
get_screenshot(frame_id)
```

---

## 10. 자주 발생하는 문제와 해결

| 문제 | 원인 | 해결 |
|------|------|------|
| 이미지들이 겹침 | x,y 확인 없이 배치 | `find_empty_space_on_canvas` 먼저 |
| 겹침 감지 필요 | 수동 확인 번거로움 | `snapshot_layout(problemsOnly:true)` |
| 노드 ID 모름 | 이름으로 ID 조회 불가 | `snapshot_layout(maxDepth:0)` + `get_screenshot` |
| 컴포넌트 텍스트 못 바꿈 | 슬롯 ID 모름 | 섹션 6 레지스트리 → `batch_get(resolveInstances:true)` |
| C() 후 U() 오류 | ID 불일치 | C()의 descendants에 함께 지정 |
| fill_container 안 먹힘 | 부모에 layout 없음 | 부모에 `layout:"horizontal/vertical"` 추가 |
| 텍스트가 안 보임 | fill 속성 없음 | `fill:"$--foreground"` 필수 |
| batch_get 토큰 폭발 | 반복 호출 | 1회 호출 후 파일 grep으로 재사용 |
| 연산 실패/롤백 | 20개 초과 | 20개 이하로 분할 |
| placeholder 미제거 | 작업 후 false 누락 | Phase 3 체크리스트 수행 |
| font family 경고 | 변수명 오타 | `$--font-primary`, `$--font-secondary` 확인 |
| 새 화면 위치 겹침 | 수동 좌표 계산 실수 | `find_empty_space_on_canvas` 자동 계산 |
| 바인딩 재사용 오류 | 이전 호출 바인딩 재사용 | batch_design 호출마다 고유 바인딩명 사용 |

---

## 11. 토큰 절약 체크리스트

```
세션 시작:
[ ] get_editor_state(include_schema: false)   ← schema는 첫 작업시만 true
[ ] snapshot_layout(maxDepth: 0)              ← 전체 캔버스 구조 파악 (최소 비용)

새 화면 추가 전:
[ ] find_empty_space_on_canvas(direction, width, height)  ← 항상 먼저!
[ ] U(frameId, {placeholder: true})          ← 작업 시작 선언

탐색 우선순위:
[ ] 1순위: 섹션 6 레지스트리 확인 (비용 0)
[ ] 2순위: snapshot_layout(parentId, maxDepth:2) + get_screenshot
[ ] 3순위: batch_get(resolveInstances:true, parentId 지정) ← 1회만
[ ] batch_get 결과 파일 경로 메모 → grep/dd로 반복 재사용

설계:
[ ] batch_design은 20개 이하로 분할
[ ] C() 후 U() 절대 금지 → descendants에 함께 지정
[ ] 바인딩 이름 호출간 재사용 금지
[ ] 중간 겹침 확인: snapshot_layout(problemsOnly: true)  ← 저렴!

완료:
[ ] get_screenshot(frameId)                  ← 최종 검증
[ ] U(frameId, {placeholder: false})         ← 반드시 해제!
[ ] 새 슬롯 ID 발견 시 섹션 6 레지스트리 업데이트
```
