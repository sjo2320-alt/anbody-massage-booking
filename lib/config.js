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
    desc: { ko: "편안한 전용 웨어를 입은 채 진행하는 정통 스포츠 테라피. 숙련된 테라피스트가 깊은 압과 섬세한 스트레칭으로 어깨·허리·다리에 쌓인 긴장을 근본부터 풀어, 한결 가볍고 유연한 몸으로 되돌려 드립니다.", en: "An authentic sports therapy performed fully clothed in our comfortable treatment wear. Expert therapists combine deep, purposeful pressure with precise assisted stretching to release tension in the shoulders, back and legs, restoring lightness and freedom of movement.", zh: "身着专属舒适理疗服进行的正统运动理疗。资深理疗师以深层精准按压结合细致拉伸，由内而外舒缓肩、腰、腿部积累的紧绷，让身体重拾轻盈与柔韧。", ja: "専用ウェアを着たまま受けていただく本格スポーツセラピー。熟練のセラピストが深く的確な圧と丁寧なストレッチで、肩・腰・脚に溜まった緊張を根本からほぐし、軽やかでしなやかな身体へと導きます。" },
    options: [{ min: 70, price: 60000 }, { min: 100, price: 85000 }] },
  { id: "sports-aroma", name: "SPORTS & AROMA",
    sub: { ko: "스포츠 + 아로마", en: "Sports + aroma oil", zh: "运动按摩 + 精油按摩", ja: "スポーツ＋アロマ" },
    desc: { ko: "ANBODY의 시그니처 코스. 스포츠 테라피로 깊이 뭉친 근육을 먼저 풀어낸 뒤, 따뜻하게 데운 프리미엄 아로마 오일로 전신을 감싸듯 마무리합니다. 몸의 회복과 마음의 휴식을 한 번에 누리는 130분의 여정입니다.", en: "The ANBODY signature. Sports therapy first releases deep-seated tension, then warm premium aroma oils envelop the whole body in a slow, flowing finish. A 130-minute journey of physical recovery and complete mental rest.", zh: "ANBODY招牌疗程。先以运动理疗释放深层肌肉紧绷，再以温热的高级芳香精油包覆全身，缓缓收尾。130分钟，同时享受身体的修复与心灵的休憩。", ja: "ANBODYのシグネチャーコース。スポーツセラピーで深いこりを解きほぐした後、温めたプレミアムアロマオイルで全身を包み込むように仕上げます。身体の回復と心の休息を同時に叶える130分の旅。" },
    options: [{ min: 130, price: 120000 }] },
  { id: "aroma", name: "AROMA",
    sub: { ko: "아로마 오일 마사지", en: "Aroma oil massage", zh: "芳香精油按摩", ja: "アロマオイルマッサージ" },
    desc: { ko: "엄선한 프리미엄 아로마 오일을 따뜻하게 데워, 길고 부드러운 손길로 전신을 천천히 감싸는 테라피. 향이 주는 깊은 안정감 속에서 순환이 살아나고, 지친 몸과 마음이 고요하게 가라앉습니다.", en: "Warmed, carefully selected premium aroma oils applied in long, unhurried strokes that slowly envelop the entire body. Wrapped in calming scent, circulation awakens while a tired body and mind settle into deep stillness.", zh: "将精选高级芳香精油温热后，以绵长柔和的手法缓缓包覆全身。在香气带来的深度安宁中唤醒循环，让疲惫的身心归于平静。", ja: "厳選したプレミアムアロマオイルを温め、長くやわらかなストロークで全身をゆっくりと包み込むセラピー。香りがもたらす深い安らぎの中で巡りが整い、疲れた心身が静かに解きほぐれていきます。" },
    options: [{ min: 70, price: 70000 }, { min: 100, price: 100000 }, { min: 130, price: 130000 }] },
  { id: "face-body", name: "FACE & BODY",
    sub: { ko: "얼굴 + 전신 관리", en: "Facial + full body", zh: "面部 + 全身护理", ja: "フェイス＆ボディ" },
    desc: { ko: "얼굴과 전신을 함께 돌보는 토탈 케어. 섬세한 페이셜 테라피로 붓기와 피로를 덜어 맑은 얼굴선을 되찾고, 이어지는 전신 테라피로 온몸의 긴장까지 풀어 머리부터 발끝까지 새로워지는 시간을 선사합니다.", en: "Total care for face and body. A delicate facial therapy eases puffiness and fatigue to reveal a clearer, refreshed contour, followed by a full-body treatment that dissolves tension, leaving you renewed from head to toe.", zh: "面部与全身兼顾的整体护理。细腻的面部理疗缓解浮肿与疲惫，重现清晰轮廓；随后的全身理疗释放周身紧绷，带来从头到脚焕然一新的体验。", ja: "顔と全身を同時にケアするトータルトリートメント。繊細なフェイシャルでむくみや疲れを和らげ、すっきりとしたフェイスラインへ。続く全身セラピーで身体の緊張まで解きほぐし、頭からつま先まで生まれ変わるひとときを。" },
    options: [{ min: 100, price: 100000 }, { min: 130, price: 130000 }, { min: 160, price: 160000 }] }
];
