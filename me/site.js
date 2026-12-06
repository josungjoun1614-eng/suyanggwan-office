// 개인 홈페이지 내용 — 이 파일만 고치면 화면 내용이 바뀝니다.
// 비워 둔 칸("")은 화면에서 "준비 중"으로 표시됩니다. 직접 채워 주세요.
// 주의: 여기 적은 내용은 인터넷에 공개됩니다.
window.SITE = {
  name: "베뢰아아카데미하우스", // 이름 예: "홍길동"
  role: "성락교회 수양관 운영 · 사무 자동화", // 하는 일 한 줄 예: "성락교회 수양관 시설·사무 담당"
  tagline: "필요한 일을 직접 만들어 해결합니다",
  intro: "성락교회 수양관의 시설 운영과 사무 체계를 기술로 개선하는 시설·사무 담당자입니다. 시설 점검·재고·식수·지출·전자결재를 하나의 통합 웹 플랫폼으로 구축해 전국 7개 수양관의 업무를 단일 체계로 연결했으며, 네트워크 인프라는 설계부터 장비 제작, 시공까지 전 과정을 직접 수행합니다.", // 자기소개 2~3문장

  // 영문 표기 — 한글 옆(아래)에 작게 함께 보입니다. 비우면 영문 줄이 나오지 않습니다.
  name_en: "Berea Academy House",
  role_en: "Sungrak Church Retreat Centers · Office Automation",
  tagline_en: "We build what we need to solve real problems.",
  intro_en: "A facilities and office manager improving the operations and administration of the Sungrak Church retreat centers through technology. I built one integrated web platform for facility inspections, inventory, meals, expenses and e-approvals, connecting the work of seven retreat centers nationwide into a single system, and I carry out network infrastructure end to end, from design and equipment fabrication to installation.",

  // 하는 일 / 관심 분야 [제목, 설명, 영문 제목, 영문 설명]
  work: [
    ["시설 운영 관리", "시설 점검·재고·식수·지출 관리 등 수양관 운영 전반을 체계적으로 총괄합니다.",
      "Facility Operations", "Oversees every part of retreat center operations, from facility inspections and inventory to meals and expenses."],
    ["업무 디지털 전환", "종이와 엑셀 중심의 업무를 웹 기반 시스템으로 전환해 전국 수양관이 하나의 플랫폼에서 협업하도록 구축합니다.",
      "Digital Transformation", "Moves paper- and spreadsheet-based work onto web systems so every retreat center collaborates on one platform."],
    ["웹 서비스 개발", "현장의 요구를 반영한 화면을 직접 설계·개발하고, 모바일 환경까지 고려한 사용자 경험을 완성합니다.",
      "Web Development", "Designs and builds screens around real field needs, with a user experience that works on mobile as well."],
    ["네트워크 인프라 구축", "네트워크 설계부터 장비 제작, 배선·설치 시공까지 인프라 전 과정을 직접 수행합니다.",
      "Network Infrastructure", "Handles the entire infrastructure process: network design, equipment fabrication, cabling and installation."]
  ],

  // 만든 것
  projects: [
    {
      title: "수양관 사무 자동화",
      title_en: "Retreat Center Office Suite",
      desc: "수양관 7곳이 함께 쓰는 사무 웹앱. 작업 일지, 사진첩, 지출결의서, 식수표, 시설 점검, 재고, 결재·승인까지 한곳에서 관리합니다.",
      desc_en: "A shared office web app for seven retreat centers: work logs, photo albums, expense reports, meal counts, inspections, inventory and approvals in one place.",
      tags: ["웹앱", "Supabase", "PWA"],
      url: "https://josungjoun1614-eng.github.io/suyanggwan-office/"
    },
    {
      title: "성락교회 수양관 홈페이지",
      title_en: "Sungrak Church Retreat Centers Website",
      desc: "수양관 7곳의 소개, 위치, 이용 안내, 공지를 보여 주는 공개 홈페이지.",
      desc_en: "A public website with introductions, directions, guides and notices for all seven retreat centers.",
      tags: ["홈페이지", "반응형"],
      url: "https://josungjoun1614-eng.github.io/suyanggwan-office/home/"
    }
  ],

  // 사진 전시실은 수양관마다 따로 열립니다. 이 순서대로 칸이 보입니다.
  places: ["삼봉리수양관", "안산수양관", "몽산포수양관", "덕정수양관", "충주수양관", "청풍기도원", "한라수양관"],

  // 사진 전시실 — 보통은 관리 페이지(admin.html)에서 올립니다. 여기 적어도 됩니다.
  // cat 에 수양관 이름을 적습니다. 목록에 없는 이름이거나 비우면 "기타 사진"으로 갑니다.
  // { title: "제목", cat: "안산수양관", date: "2026-12-01", desc: "설명", src: "photos/사진.jpg" }
  photos: [],

  // 홍보 영상 — 유튜브 주소를 넣는 것을 권장합니다(큰 영상 파일은 저장소에 올리기 어렵습니다).
  // { title: "제목", cat: "분류", date: "2026-12-01", desc: "설명", youtube: "https://youtu.be/영상ID" }
  // 작은 영상 파일은 me/videos/ 폴더에 넣고 file: "videos/파일이름.mp4" 로 적어도 됩니다.
  videos: [],

  // 자료실 — 파일은 me/files/ 폴더에 넣고 아래에 한 줄씩 적습니다.
  // { title: "제목", cat: "분류", date: "2026-12-01", desc: "설명", file: "files/파일이름.pdf" }
  // 파일 대신 인터넷 주소를 넣어도 됩니다: url: "https://..."
  // 주의: 여기 올린 파일은 누구나 내려받을 수 있습니다.
  library: [],

  // 연락처 (비워 두면 표시되지 않음)
  email: "joun1614@naver.com",
  phone: "010-8642-8553"
  // GitHub 주소는 관리자만 보도록 Supabase 표 me_admin_info에 있습니다 (여기 적으면 누구나 보게 됩니다)
};
