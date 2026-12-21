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

// 메뉴판. sub는 짧은 이름, desc는 언어별 상세 설명입니다.
export const COURSES = [
  { id: "sports", name: "SPORTS",
    sub: { ko: "스포츠 마사지", en: "Sports massage", zh: "运动按摩", ja: "スポーツマッサージ" },
    desc: { ko: "편한 옷을 입은 채로 진행해요. 근육 깊은 곳까지 압으로 풀고 스트레칭을 더해 뭉친 어깨·허리·다리를 시원하게 풀어드려요.", en: "Performed fully clothed. Deep pressure and assisted stretching release tight shoulders, back and legs.", zh: "穿着舒适衣物进行。以深层按压结合拉伸，舒缓肩、腰、腿部的紧绷肌肉。", ja: "着衣のまま行います。深めの指圧とストレッチで、肩・腰・脚のこりをしっかりほぐします。" },
    options: [{ min: 70, price: 60000 }, { min: 100, price: 85000 }] },
  { id: "sports-aroma", name: "SPORTS & AROMA",
    sub: { ko: "스포츠 + 아로마", en: "Sports + aroma oil", zh: "运动按摩 + 精油按摩", ja: "スポーツ＋アロマ" },
    desc: { ko: "스포츠 마사지로 뭉친 근육을 먼저 풀고, 따뜻한 아로마 오일로 전신을 부드럽게 마무리하는 시그니처 코스예요.", en: "Our signature: sports massage to release deep tension, finished with a warm full-body aroma oil treatment.", zh: "招牌疗程：先以运动按摩放松深层肌肉，再以温热精油舒缓全身。", ja: "シグネチャーコース。スポーツマッサージで深いこりをほぐし、温かいアロマオイルで全身を仕上げます。" },
    options: [{ min: 130, price: 120000 }] },
  { id: "aroma", name: "AROMA",
    sub: { ko: "아로마 오일 마사지", en: "Aroma oil massage", zh: "芳香精油按摩", ja: "アロマオイルマッサージ" },
    desc: { ko: "엄선한 아로마 오일로 전신을 부드럽고 길게 쓸어주는 마사지예요. 혈액순환을 돕고 몸과 마음을 깊이 이완시켜 드려요.", en: "Long, flowing strokes with curated aroma oils to improve circulation and deeply relax body and mind.", zh: "以精选芳香精油进行全身舒缓推拿，促进循环，让身心深度放松。", ja: "厳選したアロマオイルで全身をゆったりとトリートメント。巡りを整え、心身を深くリラックスさせます。" },
    options: [{ min: 70, price: 70000 }, { min: 100, price: 100000 }, { min: 130, price: 130000 }] },
  { id: "face-body", name: "FACE & BODY",
    sub: { ko: "얼굴 + 전신 관리", en: "Facial + full body", zh: "面部 + 全身护理", ja: "フェイス＆ボディ" },
    desc: { ko: "얼굴 관리와 전신 마사지를 함께 받는 코스예요. 얼굴의 붓기와 피로를 덜고 전신의 긴장까지 풀어드려요.", en: "A facial treatment paired with a full-body massage, easing puffiness and fatigue from head to toe.", zh: "面部护理搭配全身按摩，缓解面部浮肿与疲劳，放松全身。", ja: "フェイシャルと全身マッサージのセット。顔のむくみや疲れを和らげ、全身の緊張もほぐします。" },
    options: [{ min: 100, price: 100000 }, { min: 130, price: 130000 }, { min: 160, price: 160000 }] }
];
