// 매장 정보: 여기만 고치면 예약 페이지와 서버에 함께 반영됩니다.
export const SHOP = {
  name: "ANBODY MASSAGE",
  open: "10:00",        // 첫 예약 시작 시각
  lastStart: "02:00",   // 마지막 예약 시작 시각 (open보다 이르면 다음 날 새벽). 이 시각에 시작하는 예약까지 받습니다.
  step: 30,             // 예약 단위(분)
  days: 14,             // 오늘부터 며칠까지 예약 가능
  closedWeekdays: [],   // 휴무 요일 (0=일, 1=월 … 6=토). 예: [1] = 월요일 휴무
  maxPeople: 4,         // 한 번에 예약할 수 있는 최대 인원
  // 알림 받을 번호는 공개 저장소에 남지 않도록 Vercel 환경변수 OWNER_PHONE에 넣습니다.
  ownerPhone: process.env.OWNER_PHONE || ""
};

// 메뉴판. sub는 언어별 설명입니다.
export const COURSES = [
  { id: "sports", name: "SPORTS",
    sub: { ko: "스포츠 마사지", en: "Sports massage", zh: "运动按摩", ja: "スポーツマッサージ" },
    options: [{ min: 70, price: 60000 }, { min: 100, price: 85000 }] },
  { id: "sports-aroma", name: "SPORTS & AROMA",
    sub: { ko: "스포츠 + 아로마", en: "Sports + aroma oil", zh: "运动按摩 + 精油按摩", ja: "スポーツ＋アロマ" },
    options: [{ min: 130, price: 120000 }] },
  { id: "aroma", name: "AROMA",
    sub: { ko: "아로마 오일 마사지", en: "Aroma oil massage", zh: "芳香精油按摩", ja: "アロマオイルマッサージ" },
    options: [{ min: 70, price: 70000 }, { min: 100, price: 100000 }, { min: 130, price: 130000 }] },
  { id: "face-body", name: "FACE & BODY",
    sub: { ko: "얼굴 + 전신 관리", en: "Facial + full body", zh: "面部 + 全身护理", ja: "フェイス＆ボディ" },
    options: [{ min: 100, price: 100000 }, { min: 130, price: 130000 }, { min: 160, price: 160000 }] }
];
