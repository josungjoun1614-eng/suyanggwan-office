/* 4D 가상공간 영어 화면: ?lang=en 또는 홈에서 EN 선택(me_lang=en)일 때 한글 문구를 영어로 바꾼다.
   index.html(소개)와 viewer.html(3D) 둘 다 이 파일을 불러 쓴다. */
(function () {
  var q = /[?&]lang=(en|ko)\b/.exec(location.search), l = q ? q[1] : null;
  try { if (!l) l = localStorage.getItem('me_lang'); } catch (e) {}
  if (l !== 'en') return;
  var R = document.documentElement; R.lang = 'en';
  R.setAttribute('translate', 'no'); R.classList.add('notranslate');   // 브라우저 자동 번역과 서로 되바꾸지 않게

  /* 문장 통째로 바꾸는 것 (소개 페이지 긴 문장 등) */
  var X = {
    '지하 6층부터 지상 7층까지의 전열설비 평면도를 3차원 건물로 옮기고, 공정 순서에 따라 시공되는 과정을 시간축(4D)으로 재현했습니다. 브라우저에서 바로 둘러보고, 1인칭으로 걸어 다니며 배관과 콘센트 위치를 확인할 수 있습니다.':
      'Electrical plans from B6 to 7F rebuilt as a 3D building, with construction replayed step by step along a timeline (4D). Explore it right in your browser and walk through in first person to check conduits and outlet locations.',
    '원형 보이드를 중심으로 지하 대예배실과 지상 실내광장이 열린 구조로 연결되는 선교센터입니다. 전열설비 평면도(사진 도면 12장)를 바탕으로 건축 골조와 설비를 함께 모델링했습니다.':
      'A mission center where the basement main sanctuary and the ground-floor indoor plaza open onto each other around a circular void. The structure and electrical systems were modeled together from the electrical plans (12 photographed drawings).',
    '도면 확인부터 공정 설명까지 하나의 화면에서 할 수 있도록 구성했습니다.': 'Everything from checking drawings to explaining the schedule happens on one screen.',
    '타임라인을 움직이거나 재생하면 기초 → 골조 → 배관 → 마감 → 시험 순서로 건물이 지어지는 모습을 날짜별로 확인합니다.':
      'Drag or play the timeline to watch the building rise by date: foundation → frame → conduit → finishes → testing.',
    'W A S D로 층 안을 걸어 다닙니다. 벽 충돌이 적용되고, 출입문은 다가가면 자동으로 열립니다.': 'Walk through a floor with W A S D. Walls block you, and doors open automatically as you approach.',
    '전선관·콘센트·풀박스·분전반을 클릭하면 범례 기준 규격과 설치 높이가 표시됩니다.': 'Click a conduit, outlet, pull box or panel to see its legend spec and mounting height.',
    '구조, 객석, 코어, 전열설비, 조경, 상부 슬래브를 켜고 끄며 필요한 정보만 남겨 봅니다.': 'Toggle structure, seating, cores, electrical, landscaping and upper slabs to keep only what you need.',
    '바닥 마감을 반투명하게 하여 슬라브에 매입된 CD관 경로를 확인합니다.': 'Makes floor finishes translucent to reveal CD conduit routes embedded in the slab.',
    '주변광 차폐(AO)·빛번짐·색보정, 실차형 자동차, 정밀 인물, 바람에 흔들리는 수목을 적용했습니다.': 'Ambient occlusion, bloom and color grading, realistic cars, detailed people, and trees swaying in the wind.',
    '착공 2027-03-02 기준 전체 310일 중 지상층(1층~7층) 공정의 시작일과 종료일(D+일수)입니다. 앞선 D+0~180에는 지하 6층부터 지하 1층까지의 기초·골조·배관 공정이 차례로 진행됩니다.':
      'Start and end days (D+days) of above-ground work (1F–7F) within the 310-day schedule starting 2027-03-02. Before that, D+0–180 covers foundation, frame and conduit work from B6 up to B1.',
    '※ 공정 일정은 실제 공정표가 아닌 예시값입니다. 실제 공정표를 주시면 날짜를 그대로 반영할 수 있습니다.': '※ Schedule dates are examples, not the actual construction schedule. Real dates can be applied once the schedule is provided.',
    '도면 범례를 가상공간에 그대로 적용했습니다.': 'The drawing legend is applied as-is in the virtual site.',
    'HIV 4㎟ × 2, E-4㎟ · 실선 = 슬라브 매입 또는 천정 은폐 배선': 'HIV 4㎟ × 2, E-4㎟ · solid line = embedded in slab or concealed in ceiling',
    'HIV 4㎟ × 4, E-4㎟ · 파선 = 노출 배선, 새들 1.5m 간격': 'HIV 4㎟ × 4, E-4㎟ · dashed line = exposed wiring, saddles every 1.5 m',
    '권장 환경: Chrome 또는 Edge 최신 버전 · 인터넷 연결 필요(3D 엔진과 글꼴을 온라인에서 불러옴) · 그래픽 성능에 따라 처음 불러오는 데 10초 정도 걸릴 수 있습니다.':
      'Recommended: latest Chrome or Edge · Internet required (3D engine and fonts load online) · First load may take about 10 seconds depending on graphics performance.',
    '도면 사진에서 4D 가상공간을 만들어 온 과정을 순서대로 정리했습니다. 현재 모델은': 'How the 4D virtual site was built from drawing photos, in order. The current model covers',
    '과 본당 돔 지붕까지 포함합니다.': 'plus the main sanctuary dome roof.',
    '※ 층 위치·치수는 사진 도면을 근사 추적한 값이며, 공정 일정은 예시입니다. 실 이름 중 사진에서 읽히지 않은 것은 실 번호나 추정 이름으로 표기했습니다.':
      '※ Floor positions and dimensions are approximated from photographed drawings, and schedule dates are examples. Rooms whose names were unreadable are shown by number or an estimated name.',
    '설계 하나플러스건축사사무소 · 전기 다산전기기술사사무소 · 모델과 공정은 도면 기반 근사 및 예시값': 'Architecture: Hana Plus Architects · Electrical: Dasan Electrical Engineering · Model and schedule are drawing-based approximations and examples',
    '사진 도면 12장(지하6층~지상7층, 그리드 135.5m × 81.6m)을 근사 추적한 모델. 층고(지하 각 7m, 1F·2F 6m, 중3F 5m, 4F 4.5m, 5F~7F 4.2m)·공정 일정은 예시값.':
      'Model approximated from 12 photographed drawings (B6–7F, grid 135.5 m × 81.6 m). Floor heights (basements 7 m each, 1F·2F 6 m, M3F 5 m, 4F 4.5 m, 5F–7F 4.2 m) and schedule are example values.',
    '지하 각 층 7m, 1·2층 6m, 중3층 5m, 4층 4.5m, 5~7층 4.2m': 'Basements 7 m each, 1F·2F 6 m, M3F 5 m, 4F 4.5 m, 5F–7F 4.2 m',
    '각 층은 가상공간 왼쪽 패널의': 'View each floor separately with the',
    '탭으로 따로 보거나,': 'tab in the left panel of the virtual site, or use the',
    '버튼으로 그 층 바닥에 서서 둘러볼 수 있습니다.': 'buttons to stand on that floor and look around.',
    '가상공간 화면 오른쪽 위': 'The same guide is in the',
    '패널에도 같은 안내가 있습니다 (': 'panel at the top right of the virtual site (',
    '키로 접기/펼치기).': 'key to collapse/expand).',
    '— 전선관·콘센트·풀박스·분전반을 클릭하면 아래에 범례 정보(규격·설치높이) 표시, 빈 곳 클릭 시 닫힘': '— click a conduit, outlet, pull box or panel to show legend info (spec, mounting height) below; click empty space to close',
    '에서 층 버튼(1층, 지하1~6층) 클릭 → 해당 층 바닥에 서서 시작': ': click a floor button (1F, B1–B6) → start standing on that floor',
    '하면 마우스로 시선 조작 (가운데 + 표시)': 'the screen once to look around with the mouse (+ in the center)',
    '— 마우스 잠금만 해제 (걷기는 유지, 이때는': '— releases the mouse lock only (walking continues; then',
    '로 시선 회전)': 'to turn your view)',
    '벽·기둥·객석은 통과할 수 없음 (충돌 적용)': 'Walls, columns and seats block you (collision on)',
    '출입문은 약 3m 앞까지 다가가면': 'Doors',
    '자동으로 열림': 'open automatically within about 3 m',
    '— 구조, 객석, 코어, 전열설비, 조경, 상부 슬래브를 각각 켜고 끔 (예: 전열설비만 남겨 배관 경로 확인)': '— toggle structure, seating, cores, electrical, landscaping and upper slabs (e.g. keep only electrical to trace conduit routes)',
    '— 바닥 마감을 반투명하게 해 슬라브 매입 CD관(실선) 확인': '— makes floor finishes translucent to show slab-embedded CD conduit (solid line)',
    '— 그림자 음영(AO)·빛번짐·색보정, 화면이 느리면 끄기': '— ambient occlusion, bloom, color grading; turn off if slow',
    '를 끌면 해당 날짜(D+일수)까지 시공된 상태로 변경': ': drag to show the building as built up to that day (D+days)',
    '— 착공부터 순서대로 자동 진행 (다시 누르면 정지)': '— plays from groundbreaking in order (press again to stop)',
    '— 마지막 날짜(준공)로 이동': '— jump to the last day (completion)',
    '색 막대·범례 — 공정별 기간과 진행 중 공정 표시': 'Color bar & legend — duration of each task and tasks in progress',
    '※ 공정 날짜는 예시값 (실제 공정표 입력 시 교체)': '※ Schedule dates are examples (replaced when the real schedule is entered)',
    '사진 도면(1층 전열설비 평면도)을 추적해 three.js 3D 공간 구성 — 홀·객석·코어·외벽·조경, 공정 단계별로 지어지는 4D 타임라인': 'Traced the photographed 1F electrical plan into a three.js 3D space — hall, seating, cores, exterior walls, landscaping, and a 4D timeline built by stage',
    '기초 → 골조 → 배관 → 마감 → 시험 순서의 공정 구성(일정은 예시), 도면 범례(전선관·콘센트·풀박스·분전반)를 설비 정보에 적용': 'Schedule in order foundation → frame → conduit → finishes → testing (example dates); drawing legend (conduit, outlet, pull box, panel) applied to device info',
    '주변광 차폐(AO)·빛번짐·색보정, 대리석·목재·금속 재질, 하늘·조명 개선': 'Ambient occlusion, bloom, color grading; marble, wood and metal materials; improved sky and lighting',
    '지하 6개 층을 같은 방식으로 추가 — 대예배실(B1), 주차장·기계실 등, 층별 공정·걷기 지원': 'Added six basement levels the same way — main sanctuary (B1), parking, mechanical rooms, with per-floor schedule and walking',
    '주차장 실차형 자동차, 정밀 인물(의상·자세), 바람에 흔들리는 수목': 'Realistic parked cars, detailed people (clothing, poses), trees swaying in the wind',
    '목재 양개문, 1층 양쪽 사이드 통로 확인·반영, 화면 오른쪽 위 CONTROLS 사용 방법 패널': 'Wooden double doors, both 1F side passages added, CONTROLS guide panel at top right',
    '소개 페이지(index.html)와 가상공간(viewer.html) — 미리보기 자동 회전, 층별 구성·공정·사용 방법 안내': 'Intro page (index.html) and virtual site (viewer.html) — auto-rotating preview, floor guide, schedule and how-to',
    '제목의 "전열설비" 문구 삭제, 타임라인 날짜 숨김 등': 'Removed "electrical" from the title, hid timeline dates, etc.',
    '주출입구 유리 양개문 6개와 석재 계단참, 계단실-10·11 쪽 부출입구': 'Six glass double doors and stone landing at the main entrance, side entrances by Stairs-10·11',
    '발코니 객석(1층 객석 위), 조정실, 에스컬레이터 3-ESC-A·B, 패널 R4~R6·동력제어반': 'Balcony seating (above 1F seating), control room, escalators 3-ESC-A·B, panels R4–R6 and power control panel',
    '링 난간과 상부 원형 객석, 투광실, 간선 S4-M·LM-A·LM-A-1, 케이블 트레이': 'Ring railing and upper circular seating, projection room, feeders S4-M·LM-A·LM-A-1, cable trays',
    '영아부 예배실·어린이 놀이공간·옥상 테라스, 간선 42C → 영아부 예배실 분전반(5kVA), 접지단자함, 실외기': 'Infant worship rooms, children\'s play area, roof terrace, feeder 42C → infant worship room panel (5 kVA), grounding terminal box, outdoor units',
    '본당 상부 원형 돔(지름 약 40m), 곡선 커튼월 복도, 교역자실·회의실·세미나실, 타원형 기도실, LN-5A·5B': 'Circular dome over the sanctuary (about 40 m across), curved curtain-wall corridor, pastors\' office, meeting and seminar rooms, oval prayer room, LN-5A·5B',
    '중앙 타원 계단홀과 나선계단(6층↔7층), 실-601·602·701·702, LN-6A·6B·7A·7B, 전기온풍기 R12~R16, 옥상 O-D 냉난방기': 'Central oval stair hall and spiral stair (6F↔7F), rooms 601·602·701·702, LN-6A·6B·7A·7B, electric heaters R12–R16, rooftop O-D HVAC units',
    '도면 없이 7층 평면으로 가정해 추가했다가 요청에 따라 취소, B6~7F 상태로 복원': 'Added by assuming the 7F plan without a drawing, then cancelled on request and restored to B6–7F',
    '지금 보고 계신 이 내역을 웹사이트에서 볼 수 있도록 정리': 'Put this history you are reading on the website',
    '6층과 같은 곡선 띠 평면, 중앙 계단홀 바닥 개구부(나선계단)': 'Same curved-band plan as 6F, floor opening in the central stair hall (spiral stair)',
    '옥상 O-D 냉난방기 1001형(7.72) ×6, 0801형(5.7) ×2 — DUCT 1-FCV 6sq/4C, E-6': 'Rooftop O-D HVAC units type 1001 (7.72) ×6, type 0801 (5.7) ×2 — DUCT 1-FCV 6sq/4C, E-6',
    '돔을 바라보는 곡선 커튼월 복도, 좌·우 큰 실(601·602)': 'Curved curtain-wall corridor facing the dome, large rooms left and right (601·602)',
    '중앙 타원형 유리 계단홀 — 원형 나선계단으로 7층 연결': 'Central oval glass stair hall — circular spiral stair up to 7F',
    '양 끝 계단·EV·화장실·청소도구실, LN-6A·LE-6A / LN-6B·LE-6B': 'Stairs, EVs, restrooms and janitor rooms at both ends, LN-6A·LE-6A / LN-6B·LE-6B',
    '본당 상부 원형 돔(지름 약 40m) — 리브·랜턴·십자가': 'Circular dome over the sanctuary (about 40 m across) — ribs, lantern, cross',
    '돔을 바라보는 곡선 커튼월 복도, 교역자실·비서실·회의실·세미나실': 'Curved curtain-wall corridor facing the dome; pastors\' office, secretary, meeting and seminar rooms',
    '남측 반원형 유리 기도실, 양 끝 계단·EV·화장실·공조기실': 'Semicircular glass prayer room on the south; stairs, EVs, restrooms and AHU rooms at both ends',
    '좌·우 동: 영아부 예배실(카펫), 공조실(AHU), 창고, 화장실, 계단·ELEV홀': 'Left & right wings: infant worship rooms (carpet), AHU rooms, storage, restrooms, stairs and elevator halls',
    '중앙동: 어린이 놀이공간과 반원형 유리 공간, 실-01·02, AC-1 항온항습기': 'Center wing: children\'s play area and semicircular glass space, rooms 01·02, AC-1 precision AC',
    '간선 42C (1-FCV 16sq/4C, E-16) → 영아부 예배실 분전반 5kVA (MCCB 30A, ELB 20A×6)': 'Feeder 42C (1-FCV 16sq/4C, E-16) → infant worship room panel 5 kVA (MCCB 30A, ELB 20A×6)',
    '접지단자함(HI 42C·36C) → 투광실 접지선, F-8 배기팬, 옥상 실외기·화분대': 'Grounding terminal box (HI 42C·36C) → projection room ground wire, F-8 exhaust fan, rooftop outdoor units and planters',
    '원형 링(도면 원형 표기)을 둘러싼 상부 객석, 양쪽 홀 벽을 따라 이어지는 측면 객석 블록': 'Upper seating around the circular ring (circle on the drawing), side seating blocks along both hall walls',
    '가운데 투광실과 분전반 S4-M · LM-A · LM-A-1': 'Projection room in the center with panels S4-M · LM-A · LM-A-1',
    '전력간선: S4-M 185sq×1C/4(104C), LM-A 95sq×1C/4·E-50sq(82C), LM-A-1 10sq×4C(42C)': 'Power feeders: S4-M 185sq×1C/4 (104C), LM-A 95sq×1C/4·E-50sq (82C), LM-A-1 10sq×4C (42C)',
    '계단실-10(342)·11(343), EPS·PS, EV, 2층에서 올라오는 에스컬레이터 하차부': 'Stairs-10 (342)·11 (343), EPS·PS, EV, landing of the escalator from 2F',
    '1층 스탠드 위로 이어지는 발코니 객석(양 끝은 깊고 가운데는 얕은 단), 전면 월넛 패시아·유리 난간, 중앙 조정실': 'Balcony seating above the 1F stands (deep at both ends, shallow in the middle), walnut fascia and glass railing, central control room',
    '남측 로비 오픈(1·2층 통층), 커튼월 복도, 에스컬레이터 3-ESC-A·B': 'South lobby void (double height 1F·2F), curtain-wall corridor, escalators 3-ESC-A·B',
    '계단실-10·11·01·02, 장애인 EV, EPS, 사무실 201·204 (1층 코어 위로 연속)': 'Stairs-10·11·01·02, accessible EV, EPS, offices 201·204 (stacked over the 1F cores)',
    '전력간선: EPS → 케이블트레이 → 분전반 R4·R5·R6, 동력제어반 → 에스컬레이터': 'Power feeders: EPS → cable tray → panels R4·R5·R6, power control panel → escalators',
    '실내광장 101, 하부 대예배실을 내려다보는 원형 보이드와 스탠드 객석': 'Indoor plaza 101, circular void overlooking the main sanctuary below, and stand seating',
    '스탠드 뒤 출입구 양개문, 양쪽 사이드 통로(계단실-10·11 연결)': 'Double doors behind the stands, side passages on both sides (to Stairs-10·11)',
    '계단실·화장실·EV·EPS 코어, 남측 주출입구 커튼월과 캐노피': 'Cores with stairs, restrooms, EVs and EPS; south main entrance curtain wall and canopy',
    '수림대(폭 5M)·원형 화단·정원 조경, 도로와 주차 차량': 'Tree belt (5 m wide), circular flower beds and garden, road and parked cars',
    '강단, 성가대석, 회중석(장의자), 카펫 통로': 'Pulpit, choir seats, congregation pews, carpeted aisles',
    '약 9m마다 출입구 양개 목재문, 로비': 'Wooden double doors about every 9 m, lobby',
    '슬라브 매입 CD관과 벽체 콘센트': 'Slab-embedded CD conduit and wall outlets',
    '강당, 세미나실 (출입 양개문, 카펫, 의자 배치)': 'Auditorium, seminar room (double doors, carpet, chairs)',
    '매트기초, 옹벽·기둥·코어, 램프(RAMP)': 'Mat foundation, retaining walls, columns, cores, ramp',
    '주차구획선과 실차형 주차 차량': 'Parking stall lines and realistic parked cars',
    '에폭시 바닥, 천장 조명, 벽체 노출 배관': 'Epoxy floor, ceiling lights, exposed wall conduit',
    '화면을 한 번 클릭하면 마우스로 시선 조작': 'Click the screen once to look around with the mouse',
    '— 마우스 잠금 해제 (드래그로 시선 회전)': '— release mouse lock (drag to turn view)',
    '스위치 — 구조·객석·코어·전열설비·조경·상부 슬래브': 'switches — structure, seating, cores, electrical, landscaping, upper slabs',
    '— 원하는 날짜의 시공 상태': '— construction state on any day',
    '— 건물 주위를 회전': '— rotate around the building',
    '— 화면 평행 이동 (보는 위치 옮기기)': '— pan the view',
    '— 실 이름·설비 라벨 표시': '— show room names and device labels',
    '지하 6층 ~ 지상 7층(B6~7F)': 'B6 to 7F',
    '지하 6층 ~ 지상 7층 (12매)': 'B6 to 7F (12 sheets)',
    '2층~7층: 전력간선 및 동력설비 평면도': '2F–7F: power feeder and power equipment plans',
    '지하 6개층 + 지상 7개층 · 본당 돔': '6 basement + 7 above-ground floors · sanctuary dome',
    '사진 도면 12장': '12 photographed drawings',
    '앞 ·': 'forward ·', '뒤 ·': 'back ·', '왼쪽 ·': 'left ·', '오른쪽,': 'right,',
    '를 누른 채 이동하면 달리기': 'held while moving to run',
    '걷기 종료:': 'Stop walking:', '걷기 종료 —': 'Stop walking —',
    '이동,': 'move,', '에서 층 버튼 클릭': ': click a floor button', '탭 — 전체 또는 한 층(B6~7F)만 표시': 'tab — show all or one floor (B6–7F)',
    '탭 — 전체 또는 한 층만 표시': 'tab — show all or a single floor',
    '버튼 — 처음 시점으로 복귀': 'button — return to the starting view',
    '스위치 — 구조, 객석, 코어, 전열설비, 조경, 상부 슬래브를 각각 켜고 끔 (예: 전열설비만 남겨 배관 경로 확인)': 'switches — toggle structure, seating, cores, electrical, landscaping and upper slabs (e.g. keep only electrical to trace conduit routes)',
    '화면을 한 번': 'Click', '4D 공정': '4D schedule', '공정': 'Schedule'
  };

  /* 낱말·구절 바꾸기 (긴 것부터) — 3D 라벨·설비 정보·공정 이름 등 */
  var D = {
    '크리스찬 선교센터': 'Christian Mission Center', '4D 가상공간': '4D Virtual Site', '가상공간 들어가기': 'Enter the virtual site',
    '가상공간 전체 화면으로 보기': 'Open the virtual site full screen', '사용 방법 보기': 'How to use', '실시간 3D 미리보기': 'Live 3D preview',
    '4D 가상공간 미리보기': '4D virtual site preview', '전체 화면': 'Full screen', '홈으로 돌아가기': 'Back to home', '← 홈페이지': '← Home', '홈으로': 'Home',
    '사업 개요': 'Overview', '층별 구성': 'Floors', '주요 기능': 'Features', '4D 공정 구성 — 지상층 공정 (예시)': '4D Schedule — Above-ground Work (example)',
    '4D 공정 재현 기간 (예시)': '4D schedule span (example)', '그리드 기준 평면 규모': 'Plan size on grid', '작업 내역': 'History', '사용 방법': 'How to use',
    '공사명': 'Project', '설계': 'Design', '하나플러스건축사사무소': 'Hana Plus Architects', '다산전기기술사사무소 (전기)': 'Dasan Electrical Engineering (electrical)',
    '대상 도면': 'Drawings', '전열설비 평면도': 'Electrical outlet plans', '층고 (모델)': 'Floor heights (model)', '(도면 기반 근사값)': '(approximated from drawings)',
    '전열설비 범례': 'Electrical Legend', '4D 공정 재생': '4D schedule playback', '설비 정보 클릭': 'Click for device info', '레이어 · 층 분리': 'Layers · floors',
    '사실적 표현': 'Realistic rendering', '① 둘러보기 (전체 보기 모드)': '① Look around (overview mode)', '② 걸어 다니기 (1인칭)': '② Walk around (first person)',
    '③ 층 · 레이어 보기': '③ Floors · layers', '④ 4D 공정 보기 (하단 타임라인)': '④ 4D schedule (bottom timeline)', '① 둘러보기': '① Look around',
    '② 걸어 다니기': '② Walk around', '③ 층 · 레이어': '③ Floors · layers', '④ 4D 공정': '④ 4D schedule', '하단 타임라인': 'Bottom timeline',
    'CONTROLS · 사용 방법': 'CONTROLS · How to use', '왼쪽 드래그': 'Left-drag', '오른쪽 드래그': 'Right-drag', '마우스 휠': 'Mouse wheel', '— 확대 / 축소': '— zoom in / out',
    '— 건물 주위 회전': '— rotate around the building', '— 화면 평행 이동': '— pan the view', '— 범례 정보 표시, 빈 곳 클릭 시 닫힘': '— show legend info; click empty space to close',
    '설비 클릭': 'Click a device', '왼쪽 패널': 'Left panel', '1인칭 걷기': 'Walk (first person)', '1인칭': 'First person', '전체 보기': 'Overview', '클릭': 'click',
    '달리기': 'run', '드래그': 'drag', '버튼': 'button', '슬라이더': 'Slider', '▶ 공정 재생': '▶ Play schedule', '⏸ 일시정지': '⏸ Pause', '완공 상태': 'Completed',
    '— 착공부터 자동 진행': '— plays from groundbreaking', '— 준공 시점으로 이동': '— jump to completion', '— 매입 CD관 확인': '— see embedded CD conduit', '— 느리면 끄기': '— turn off if slow',
    '접기': 'Collapse', '펼치기': 'Expand', '단축키 H': 'Shortcut H', '전체 화면 ↗': 'Full screen ↗',
    '구조·벽체·커튼월': 'Structure · walls · curtain wall', '스탠드·객석': 'Stands · seating', '코어(계단실·화장실·EV)': 'Cores (stairs · restrooms · EV)',
    '전열설비': 'Electrical', '조경·도로·사람': 'Landscape · road · people', '상부 슬래브·천장 조명': 'Upper slabs · ceiling lights', '바닥 투시 (매입배관 보기)': 'See-through floor (embedded conduit)',
    '바닥 투시': 'See-through floor', '실명 라벨': 'Labels', '고품질 렌더링 (AO·빛번짐·색보정)': 'High quality (AO · bloom · color)', '고품질 렌더링': 'High quality rendering',
    '표시': 'Display', '전체': 'All', '중3': 'M3', '중3F': 'M3F',
    '기본 모델': 'Base model', '실제 공정표 · 범례 반영': 'Schedule · legend applied', '사실적·고급 표현': 'Realistic, premium rendering', '지하층': 'Basements',
    '지하1층 ~ 지하6층 추가': 'Added B1–B6', '디테일': 'Details', '자동차 · 인물 · 수목': 'Cars · people · trees', '1층 보완': '1F refinements',
    '출입문 · 통로 · 사용 방법': 'Doors · passages · how-to', '웹사이트': 'Website', '바탕화면 웹사이트 제작': 'Desktop website', '정리': 'Cleanup', '표시 문구 정리': 'Label cleanup',
    '1층 재반영': '1F redo', '지상1층 도면 재반영': '1F drawing re-applied', '지상2층 추가': 'Added 2F', '지상중3층 추가': 'Added M3F', '지상4층 추가': 'Added 4F',
    '지상5층 + 본당 DOME 지붕': '5F + sanctuary DOME roof', '지상6층 · 7층 추가': 'Added 6F · 7F', '취소': 'Cancelled', '지상8층 — 추가 후 취소': '8F — added, then cancelled',
    '현재': 'Now', '작업 내역 페이지 추가': 'Added history page', '1층 도면 → 4D 가상공간': '1F drawing → 4D virtual site', '표현': 'Rendering',
    '실-701·702 · 옥상 냉난방 실외기': 'Rooms 701·702 · rooftop HVAC outdoor units', '실-601·602 · 중앙 나선계단홀': 'Rooms 601·602 · central spiral stair hall',
    '본당 DOME 지붕 · 교역자실 · 타원형 기도실': 'Sanctuary DOME roof · pastors\' office · oval prayer room', '영아부 예배실 · 어린이 놀이공간 · 옥상 테라스': 'Infant worship rooms · children\'s play area · roof terrace',
    '상부 객석 · 원형 링 · 투광실': 'Upper seating · circular ring · projection room', '발코니 객석 · 로비 오픈': 'Balcony seating · lobby void', '실내광장 · 스탠드': 'Indoor plaza · stands',
    '강당 · 세미나실 · 주차장': 'Auditorium · seminar room · parking', '주차구획과 램프, 주차 차량': 'Parking stalls, ramps and parked cars',
    'LN-B2A · LE-B2A, LN-B2C 분전반': 'LN-B2A · LE-B2A, LN-B2C panels', '전기온풍기 R12~R16': 'electric heaters R12–R16', '전기방열기 R5~R10': 'electric radiators R5–R10',
    '에어컨 R11': 'air conditioner R11', '설치높이': 'Mounting height', '콘센트 2구, 1E, 250V 15A': 'Duplex outlet, 1E, 250V 15A', '콘센트 벽매입 방수형 (WP)': 'Flush waterproof outlet (WP)',
    '풀박스 150×150×100': 'Pull box 150×150×100', '전등·전열용 분전반': 'Lighting & outlet panel', 'CD전선관 16C · 슬라브 매입': 'CD conduit 16C · embedded in slab',
    '강제전선관 25C · 노출': 'Steel conduit 25C · exposed', '강제전선관(Steel Conduit) 25C · 노출': 'Steel conduit 25C · exposed',
    /* 공정 */
    '매트기초': 'mat foundation', '옹벽': 'retaining wall', '기둥': 'column', '기계전기실': 'M&E room', '바닥 슬래브': 'floor slab', '구조 슬래브': 'structural slab',
    '매입배관 CD관': 'embedded CD conduit', '기둥 골조': 'column frame', '벽체': 'walls', '코어': 'core', '커튼월': 'curtain wall', '램프': 'ramp', '바닥 마감(타일·카펫)': 'floor finish (tile · carpet)',
    '강단·회중석': 'pulpit · pews', '좌석·주차구획': 'seats · parking stalls', '주차구획': 'parking stalls', '노출배관': 'exposed conduit', '상부 슬래브·천장': 'upper slab · ceiling',
    '발코니 객석': 'balcony seating', '전력간선': 'power feeder', '동력설비': 'power equipment', '홀 외벽': 'hall exterior wall', '상부 객석': 'upper seating', '원형 링': 'circular ring',
    '투광실': 'projection room', '실 구획': 'room partitions', '옥상 테라스': 'roof terrace', '접지': 'grounding', '지붕 슬래브': 'roof slab', '본당 DOME 지붕': 'Sanctuary DOME roof',
    '기도실': 'prayer room', '계단홀': 'stair hall', '나선계단': 'spiral stair', '분전반·콘센트/입선': 'Panels · outlets / wiring', '조경·포장·도로': 'Landscape · paving · road',
    '절연·통전 시험': 'Insulation · continuity test', '준공·개관': 'Completion · opening', '준공': 'Completion', '구조·벽체': 'structure · walls', '전력·옥상 실외기': 'power · rooftop units',
    '실외기': 'outdoor unit', '바닥 마감': 'floor finish',
    /* 3D 라벨 */
    'OPEN – 하부 대예배실 보이드': 'OPEN – void to main sanctuary below', '부출입구': 'Side entrance', '주출입구': 'Main entrance', '서측 사이드 통로': 'West side passage',
    '동측 사이드 통로': 'East side passage', '실내광장': 'Indoor plaza', '전열분전반 (좌)': 'Outlet panel (L)', '전열분전반 (우)': 'Outlet panel (R)', '수림대 (폭 5M)': 'Tree belt (5 m wide)',
    '동력제어반': 'Power control panel', '에스컬레이터': 'Escalator', '탑승구': 'boarding', '매입': 'embedded', '노출': 'exposed', '2층 로비 오픈 (1·2층 통층)': '2F lobby void (1F·2F double height)',
    '장애인 EV': 'Accessible EV', 'ELEV홀': 'Elevator hall', '계단실·EV': 'Stairs · EV', '화장실·EV': 'Restroom · EV', '계단실': 'Stairs', '계단-': 'Stair-', '계단': 'Stairs',
    '화장실(여)': 'Women\'s restroom', '화장실(남)': 'Men\'s restroom', '화장실': 'Restroom', '공조기실': 'AHU room', '공조실': 'AHU room', '관리실': 'Management office',
    '교역자실': 'Pastors\' office', '기계실': 'Mechanical room', '대기': 'Waiting', '대예배실': 'Main sanctuary', '발전기실': 'Generator room', '복도': 'Corridor', '부속실': 'Vestibule',
    '비서실': 'Secretary', '사무실': 'Office', '성가대석': 'Choir', '세미나실': 'Seminar room', '승강장': 'Landing', '어린이 놀이공간': 'Children\'s play area', '영아부 예배실': 'Infant worship room',
    '저수조': 'Water tank', '전기실': 'Electrical room', '접지단자함': 'Grounding terminal box', '조정실': 'Control room', '주차장': 'Parking', '창고': 'Storage', '청소도구실': 'Janitor room',
    '회의실': 'Meeting room', '강당': 'Auditorium', '강단': 'Pulpit', '강의실': 'Classroom', '로비': 'Lobby', '항온항습기': 'precision AC', '배기팬': 'exhaust fan', '냉난방기': 'HVAC unit',
    '에어컨': 'Air conditioner', '스탠드': 'Stands', '객석': 'seating', '원형 링 (도면 원형 표기)': 'Circular ring (circle on drawing)', '(나선계단 ↑7층)': '(spiral stair ↑7F)', '(나선계단 ↓6층)': '(spiral stair ↓6F)',
    '(옥상 출입)': '(roof access)', '실-': 'Room ',
    /* 설비 정보 */
    '전등·전열 분전반': 'lighting & outlet panel', '전등·전열용 분전반': 'Lighting & outlet panel', '분전반': 'panel', '전등·전열': 'lighting & outlets', '비상 분전반': 'emergency panel',
    '비상용': 'emergency', '비상': 'emergency', '(계통도 참조)': '(see single-line diagram)', '계통도 참조': 'see single-line diagram', '명칭 기준 추정': 'estimated from name', '간선 분기': 'feeder branch',
    '간선': 'Feeder', '동력분전반': 'power panel', '동력': 'power', '분기회로': 'Branch circuit', '분기': 'branch', '도면 표기': 'Drawing mark', '도면 기호': 'Drawing symbol', '수량': 'qty',
    '실선 = 슬라브 매입 또는 천정 은폐 배선': 'solid line = embedded in slab or concealed in ceiling', '파선 = 노출 배선': 'dashed line = exposed wiring', '새들 1.5m 간격 고정': 'saddles every 1.5 m',
    '범례': 'Legend', '범례에서 확인되지 않아 바닥형 콘센트로 표시 (확인 필요)': 'not in the legend; shown as a floor outlet (to be confirmed)',
    '바닥 콘센트 (플로어박스)': 'Floor outlet (floor box)', '를 바닥형 2구 콘센트로 해석': 'interpreted as a duplex floor outlet', '황동 커버': 'brass cover',
    '본당(홀) 상부 원형 돔': 'circular dome over the sanctuary (hall)', '지름 약': 'about', '사진 도면 근사': 'approximated from photo drawings', '실별': 'per-room',
    '조명': 'lighting', '전열': 'outlets', '온풍기': 'heater', '방열기': 'radiator', '옥상 테라스 설치': 'installed on roof terrace', '전원 공급': 'power supply', '경유 공급': 'supplied via',
    '로비 오픈부': 'lobby void', '상부층 연결': 'connects upper floors', '연결': 'connected', '층고 약': 'floor height about', '경사': 'slope', '폭': 'width', '디딤판': 'steps',
    '기도실 좌·우 설치': 'installed left & right of the prayer room', '엘리베이터 (EV)': 'Elevator (EV)', '엘리베이터': 'Elevator', '각 층 승강장': 'landing on every floor',
    '스테인리스 중앙 개폐 문': 'stainless center-opening doors', '층 표시기·호출 버튼': 'floor indicator · call button', '영아부 예배실용 분전반': 'Infant worship room panel', '용량': 'capacity',
    '메인': 'main', '원형 나선계단': 'Circular spiral stair', '중앙 타원 홀': 'central oval hall', '도면 R 표기 회로': 'drawing R circuits', '주변': 'nearby', '위치': 'location',
    '전기방열기': 'Electric radiator', '전기온풍기': 'Electric heater', '케이블트레이(래더형)': 'cable tray (ladder)', '케이블트레이': 'cable tray', '천장 하부 행거 지지': 'hung below ceiling',
    '간격': 'spacing', '깊이': 'depth', '이하': 'or less', '측 설치': 'side', '설치': 'installed', '콘센트': 'outlet', '벽매입 방수형': 'flush waterproof', '슬라브 매입': 'embedded in slab',
    '전선관': 'conduit', '전력': 'power', '대예배실 연결': 'connects to main sanctuary', '형': ' type', '중앙': 'center', '좌': 'L', '우': 'R', '좌석': 'seats', '스위치': 'switch', 'CD관': 'CD conduit', '조경': 'landscaping', '상부 슬래브': 'upper slab', '배관': 'conduit', '구조': 'structure', '시공': 'construction'
  };

  var RX = [
    [/D\+(\d+)일/g, 'D+$1'], [/(\d+)일/g, '$1 days'], [/\((\d+)대\)/g, '($1 cars)'], [/×(\d+)대/g, '×$1'], [/(\d+)대/g, '×$1'],
    [/지상중3층|중3층/g, 'M3F'], [/지하\s?(\d)층/g, 'B$1'], [/지상\s?(\d)층/g, '$1F'], [/(\d)층/g, '$1F'], [/(\d+)개/g, '$1'], [/(\d+)장/g, '$1 sheets'],
    [/^층$/, 'Floor'], [/약 (\d)/g, 'approx. $1']
  ];
  var K = Object.keys(D).sort(function (a, b) { return b.length - a.length; });
  var H = /[가-힣]/;
  function tr(s) {
    if (!H.test(s)) return s;
    var t = s.trim(), pre = s.slice(0, s.indexOf(t)), post = s.slice(s.indexOf(t) + t.length);
    if (X[t]) return pre + X[t] + post;
    if (D[t]) return pre + D[t] + post;
    for (var j = 0; j < K.length && H.test(t); j++) if (t.indexOf(K[j]) >= 0) t = t.split(K[j]).join(D[K[j]]);
    for (var i = 0; i < RX.length && H.test(t); i++) t = t.replace(RX[i][0], RX[i][1]);
    return pre + t.replace(/\s{2,}/g, ' ') + post;
  }
  var seen = new WeakMap();
  function attrs(e) { ['title', 'placeholder', 'aria-label'].forEach(function (a) { var v = e.getAttribute && e.getAttribute(a); if (v && H.test(v)) e.setAttribute(a, tr(v)); }); }
  function walk(n) {
    if (n.nodeType === 3) {
      if (!H.test(n.nodeValue)) return;
      var c = seen.get(n) || 0; if (c > 4) return;
      var t = tr(n.nodeValue); if (t !== n.nodeValue) { seen.set(n, c + 1); n.nodeValue = t; } return;
    }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    attrs(n);
    for (var ch = n.firstChild; ch; ch = ch.nextSibling) walk(ch);
  }
  function title() { if (H.test(document.title)) document.title = tr(document.title).replace('Christian Mission Center (B6~7F)', 'Christian Mission Center (B6–7F)'); }
  function start() {
    /* 같은 폴더의 3D 화면도 영어로 열리게 */
    document.querySelectorAll('iframe[src^="viewer.html"],a[href^="viewer.html"],a[href="index.html"]').forEach(function (e) {
      var a = e.tagName === 'IFRAME' ? 'src' : 'href', v = e.getAttribute(a);
      if (v && !/lang=/.test(v)) e.setAttribute(a, v + (v.indexOf('?') < 0 ? '?' : '&') + 'lang=en');
    });
    walk(document.body); title();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') attrs(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.ME_LANG_EN = true;
})();
