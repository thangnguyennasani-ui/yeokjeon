import { Language } from '../i18n/translations.js';

export const MEDIA_ASSETS = {
  logo: '/assets/brand/logo-header.png',
  logoFooter: '/assets/brand/logo-footer.png',
  heroBg: '/src/assets/images/hero_clinking_beer_1796719669750.jpg',
  spicyNoodles: '/src/assets/images/dish_spicy_noodles_beer_1796719671447.jpg',
  braisedSeafood: '/src/assets/images/dish_braised_seafood_1796719670184.jpg',
  crispyChicken: '/src/assets/images/dish_crispy_chicken_cheese_1796719672531.jpg',
  signatureMugs: '/src/assets/images/signature_ice_beer_mugs_1796719674329.jpg',
  pubInterior: '/src/assets/images/pub_interior_halmaek_1796719672785.jpg',
};

export type MenuCategoryKey = 'main' | 'side' | 'dry' | 'dessert' | 'rice' | 'drinks';

export interface DishItem {
  id: string;
  category: MenuCategoryKey;
  image: string;
  objectPos?: string;
  isBest?: boolean;
  price: string;
  krName: string;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export const MENU_DISHES: DishItem[] = [
  {
    id: 'bia-tuyet',
    category: 'drinks',
    image: MEDIA_ASSETS.signatureMugs,
    objectPos: 'center center',
    isBest: true,
    price: '59.000₫',
    krName: '역전 살얼음맥주 (-2°C)',
    names: {
      VN: 'Bia tuyết',
      EN: 'Signature Ice Beer (-2°C)',
      CN: '招牌雪花冰啤 (-2°C)',
    },
    descriptions: {
      VN: 'Bia tươi ủ lạnh 48 giờ dưới 0°C, rót vào ly thủy tinh ướp đông sâu tạo lớp tinh thể đá tuyết mát lạnh sảng khoái.',
      EN: 'Draft beer cold-aged for 48 hours below 0°C and poured into deep-frosted mugs for an instant snowy crystal head.',
      CN: '0°C 以下低温熟成 48 小时鲜啤，倒入急冻酒杯，顶部凝结绵密爽口雪花冰晶。',
    },
  },
  {
    id: 'bia-dua-tuoi',
    category: 'drinks',
    image: MEDIA_ASSETS.heroBg,
    objectPos: 'center center',
    isBest: true,
    price: '79.000₫',
    krName: '코코넛 생맥주',
    names: {
      VN: 'Bia dừa tươi',
      EN: 'Fresh Coconut Draft Beer',
      CN: '鲜椰子生啤',
    },
    descriptions: {
      VN: 'Sự kết hợp độc đáo giữa bia tuyết mát lạnh và hương vị nước dừa tươi thanh ngọt, dễ uống, được thực khách Sài Gòn cực kỳ yêu thích.',
      EN: 'A signature fusion of icy draft beer and silky natural coconut aroma—refreshing, aromatic, and smooth.',
      CN: '冰爽鲜啤与清甜鲜椰风味巧妙融合，口感顺滑清新，备受食客喜爱。',
    },
  },
  {
    id: 'lau-bo-cay-shabu',
    category: 'main',
    image: MEDIA_ASSETS.braisedSeafood,
    objectPos: 'center 45%',
    isBest: true,
    price: '289.000₫',
    krName: '매운 소고기 샤브전골',
    names: {
      VN: 'Lẩu bò cay Shabu',
      EN: 'Spicy Beef Shabu Hotpot',
      CN: '香辣牛肉涮锅',
    },
    descriptions: {
      VN: 'Nước dùng cay nồng đậm vị xương hầm Hàn Quốc cùng thịt bò thái mỏng mềm ngọt, nấm tươi và rau cải thảo ăn kèm mì udon.',
      EN: 'Rich spicy Korean bone broth brimming with tender sliced beef brisket, seasonal mushrooms, cabbage, and udon noodles.',
      CN: '浓郁韩式香辣牛骨高汤，搭配鲜嫩肥牛片、时蔬菌菇与爽滑乌冬面。',
    },
  },
  {
    id: 'nhong-tai-heo-ga-chien',
    category: 'main',
    image: MEDIA_ASSETS.crispyChicken,
    objectPos: '30% 35%',
    isBest: true,
    price: '245.000₫',
    krName: '오돌뼈 & 순살치킨',
    names: {
      VN: 'Nhộng tai heo bao & gà chiên',
      EN: 'Crispy Pork Cartilage & Fried Chicken',
      CN: '脆骨猪耳配韩式炸鸡',
    },
    descriptions: {
      VN: 'Bộ đôi nhắm bia trứ danh: tai heo sần sật xào cay thơm lừng kết hợp gà chiên giòn rụm vàng ươm.',
      EN: 'A legendary beer-pub duo pairing smoky spicy crunchy pork ear cartilage with golden crispy boneless fried chicken.',
      CN: '经典下酒双拼：香辣爽脆猪耳软骨搭配金黄酥脆无骨炸鸡。',
    },
  },
  {
    id: 'ga-nguyen-con-sot-pho-mai-toi',
    category: 'main',
    image: MEDIA_ASSETS.crispyChicken,
    objectPos: '60% 45%',
    isBest: true,
    price: '319.000₫',
    krName: '갈릭 치즈 통닭',
    names: {
      VN: 'Gà nguyên con sốt phô mai tỏi',
      EN: 'Whole Fried Chicken with Garlic Cheese',
      CN: '蒜香芝士整只炸鸡',
    },
    descriptions: {
      VN: 'Gà ta nguyên con chiên giòn da, rưới sốt tỏi mật ong thơm lừng cùng chảo phô mai mozzarella kéo sợi béo ngậy.',
      EN: 'Crisp-skinned whole chicken served alongside bubbling mozzarella cheese fondue and roasted garlic sauce.',
      CN: '外酥里嫩的整只炸鸡，搭配浓郁拉丝马苏里拉芝士与香浓烤蒜酱。',
    },
  },
  {
    id: 'suon-cay-phu-pho-mai',
    category: 'main',
    image: MEDIA_ASSETS.braisedSeafood,
    objectPos: '70% 60%',
    isBest: true,
    price: '299.000₫',
    krName: '치즈 등갈비',
    names: {
      VN: 'Sườn cay phủ phô mai',
      EN: 'Spicy Cheese Pork Ribs',
      CN: '芝士辣炖猪排',
    },
    descriptions: {
      VN: 'Sườn non hầm mềm tẩm sốt gochujang cay ngọt, cuộn cùng lớp phô mai tan chảy béo thơm trên chảo gang nóng hổi.',
      EN: 'Fall-off-the-bone back ribs glazed in sweet-spicy gochujang and wrapped in molten mozzarella on a sizzling skillet.',
      CN: '软烂脱骨猪肋排裹满韩式辣酱，现场卷满拉丝融化芝士，香辣过瘾。',
    },
  },
  {
    id: 'lau-tuong-han-suon-bo',
    category: 'main',
    image: MEDIA_ASSETS.braisedSeafood,
    objectPos: '35% 55%',
    isBest: true,
    price: '329.000₫',
    krName: '된장 갈비 전골',
    names: {
      VN: 'Lẩu tương Hàn sườn bò',
      EN: 'Korean Doenjang Beef Rib Stew',
      CN: '韩式大酱牛排火锅',
    },
    descriptions: {
      VN: 'Nồi lẩu tương đậu truyền thống Hàn Quốc ninh cùng sườn bò hầm mềm, đậu hũ non, bí ngòi và ớt xanh cay dịu.',
      EN: 'Traditional fermented Korean soybean paste stew simmered with tender beef ribs, silky tofu, zucchini, and green chili.',
      CN: '传统韩式大酱慢炖牛肋排，加入嫩豆腐、西葫芦与青椒，汤醇肉香。',
    },
  },
  {
    id: 'thit-luoc-khay-lon',
    category: 'side',
    image: MEDIA_ASSETS.crispyChicken,
    objectPos: '50% 65%',
    isBest: true,
    price: '259.000₫',
    krName: '할맥 대왕 보쌈',
    names: {
      VN: 'Thịt luộc khay lớn',
      EN: 'Grandma Bossam Pork Platter',
      CN: '外婆大份白切五花肉拼盘',
    },
    descriptions: {
      VN: 'Ba rọi heo luộc thảo mộc thái lát dày mềm ngọt, ăn kèm kim chi củ cải giòn, tỏi ngâm và mắm tép Hàn Quốc.',
      EN: 'A generous platter of herb-simmered pork belly served with radish kimchi, pickled garlic, and fermented shrimp dip.',
      CN: '草本慢煮五花肉切片丰盛拼盘，配爽口萝卜泡菜、蒜片及韩式虾酱。',
    },
  },
  {
    id: 'thit-heo-luoc-cai-nuong',
    category: 'side',
    image: MEDIA_ASSETS.spicyNoodles,
    objectPos: '50% 55%',
    price: '239.000₫',
    krName: '보쌈 & 구운 배추',
    names: {
      VN: 'Thịt heo luộc & cải nướng',
      EN: 'Boiled Pork Belly & Charred Napa Cabbage',
      CN: '白切五花肉配炭烤白菜',
    },
    descriptions: {
      VN: 'Thịt ba rọi luộc mềm quyện cùng bắp cải thảo nướng xém cạnh ngọt thanh và sốt tương ớt đặc trưng.',
      EN: 'Succulent sliced pork belly paired with caramelized charred napa cabbage leaves and house ssamjang.',
      CN: '软嫩五花肉搭配微焦清甜的烤大白菜，佐特调韩式包饭酱。',
    },
  },
  {
    id: 'tokbokki-muc-chapaguri',
    category: 'side',
    image: MEDIA_ASSETS.spicyNoodles,
    objectPos: 'center 60%',
    isBest: true,
    price: '189.000₫',
    krName: '통오징어 짜파구리 떡볶이',
    names: {
      VN: 'Tokbokki mực sốt tương đen (Chapaguri)',
      EN: 'Whole Squid Chapaguri Tteokbokki',
      CN: '整只鱿鱼炸酱乌冬炒年糕',
    },
    descriptions: {
      VN: 'Bánh gạo dai dẻo hòa quyện mì Chapaguri sốt tương đen cay nhẹ cùng mực ống nguyên con chiên giòn.',
      EN: 'Chewy rice cakes tossed in rich spicy black-bean Chapaguri glaze, topped with a crispy whole squid.',
      CN: '软糯年糕融合香辣炸酱乌冬面，搭配整只酥脆炸鱿鱼，层次丰富。',
    },
  },
  {
    id: 'mi-tron-lanh-thit-ran',
    category: 'rice',
    image: MEDIA_ASSETS.spicyNoodles,
    objectPos: '40% 50%',
    isBest: true,
    price: '169.000₫',
    krName: '쫄면 & 바삭 고기튀김',
    names: {
      VN: 'Mì trộn lạnh thịt rán',
      EN: 'Cold Spicy Bibim Noodles & Crispy Pork',
      CN: '韩式辣拌冷面配脆炸肉',
    },
    descriptions: {
      VN: 'Mì dai trộn sốt ớt chua ngọt mát lạnh ăn cùng bắp cải thái sợi và thịt heo chiên giòn tan — món giải ngấy số 1.',
      EN: 'Chewy cold noodles tossed in tangy sweet-spicy gochujang dressing with crisp shredded cabbage and fried pork.',
      CN: '劲道冷面拌入酸甜微辣酱汁，铺上爽脆包菜丝与香酥炸肉，解腻首选。',
    },
  },
  {
    id: 'mi-luon-dau-vung',
    category: 'rice',
    image: MEDIA_ASSETS.spicyNoodles,
    objectPos: '55% 65%',
    price: '179.000₫',
    krName: '들기름 장어 막국수',
    names: {
      VN: 'Mì lươn dầu vừng',
      EN: 'Perilla Oil Eel Noodles',
      CN: '紫苏油鳗鱼拌面',
    },
    descriptions: {
      VN: 'Sợi mì kiều mạch thơm nức dầu vừng rang, kết hợp lươn nướng sốt teriyaki đậm đà và rong biển giòn.',
      EN: 'Fragrant buckwheat noodles dressed in toasted perilla oil, glazed grilled eel, and crisp roasted nori.',
      CN: '醇香烤紫苏油拌荞麦面，搭配酱烤肥美鳗鱼与酥脆海苔碎。',
    },
  },
  {
    id: 'chan-ga-khong-xuong-tortilla',
    category: 'dry',
    image: MEDIA_ASSETS.crispyChicken,
    objectPos: '25% 75%',
    isBest: true,
    price: '175.000₫',
    krName: '무뼈 닭발 & 또띠아',
    names: {
      VN: 'Chân gà không xương cuốn bánh tortilla',
      EN: 'Spicy Boneless Chicken Feet & Tortilla Wraps',
      CN: '香辣无骨鸡爪配墨西哥卷饼',
    },
    descriptions: {
      VN: 'Chân gà rút xương xào lửa lớn cay thơm, ăn kèm bánh tortilla nướng ấm và sốt kem tỏi béo dịu.',
      EN: 'Wok-charred spicy boneless chicken feet meant to be wrapped in warm flour tortillas with cool garlic crema.',
      CN: '猛火爆炒香辣无骨鸡爪，卷入温热薄饼并蘸上蒜香奶油酱，风味一绝。',
    },
  },
  {
    id: 'banh-okonomiyaki-vien-muc',
    category: 'dessert',
    image: MEDIA_ASSETS.crispyChicken,
    objectPos: '65% 70%',
    price: '149.000₫',
    krName: '오징어볼 오코노미야끼',
    names: {
      VN: 'Bánh Okonomiyaki viên mực',
      EN: 'Squid Ball Okonomiyaki Pancake',
      CN: '墨鱼丸大阪烧薄饼',
    },
    descriptions: {
      VN: 'Bánh áp chảo giòn viền nhân viên mực dai ngọt, phủ sốt mayonnaise, cá bào nhảy múa và snack ăn vặt tráng miệng nhẹ.',
      EN: 'Crisp-edged savory pancake studded with bouncy squid balls, sweet glaze, creamy mayo, and bonito flakes.',
      CN: '外焦里嫩的墨鱼丸风味煎饼，淋上香甜照烧酱、蛋黄酱与舞动木鱼花。',
    },
  },
];

export interface NewsStory {
  id: string;
  image: string;
  objectPos: string;
  date: string;
  titles: Record<Language, string>;
  excerpts: Record<Language, string>;
  bodies: Record<Language, string[]>;
}

export const NEWS_STORIES: NewsStory[] = [
  {
    id: 'u-lanh-48-gio',
    image: MEDIA_ASSETS.spicyNoodles,
    objectPos: 'center center',
    date: '15.05.2025',
    titles: {
      VN: 'ĐIỀU ĐẶC BIỆT TRONG PHƯƠNG PHÁP Ủ LẠNH 48 GIỜ',
      EN: 'THE SECRET BEHIND OUR 48-HOUR SUB-ZERO COLD AGING',
      CN: '揭秘 48 小时零下低温熟成的独特之处',
    },
    excerpts: {
      VN: 'Bí mật tạo nên lớp tinh thể tuyết mịn màng ngay khi bia chạm thành ly.',
      EN: 'How controlled freezing creates delicate ice crystals the moment draft beer meets the glass.',
      CN: '探索啤酒倒入杯中瞬间凝结绵密冰晶雪沫的核心秘诀。',
    },
    bodies: {
      VN: [
        'Khác với các loại bia tươi thông thường chỉ được làm lạnh nhanh qua cuộn đồng, Bia Tuyết tại Yeokjeon Halmaek trải qua chu trình ủ lạnh ổn định suốt 48 giờ ở mức nhiệt dưới 0°C.',
        'Song song với đó, những chiếc ly thủy tinh dày được đặt trong tủ cấp đông chuyên dụng trước giờ phục vụ. Khi dòng bia mát lạnh rót xuống thành ly đóng băng, sự chênh lệch nhiệt độ tức thời tạo nên lớp bọt tuyết mịn như kem, giữ lạnh lâu gấp đôi và trọn vẹn hương hoa bia tươi mới.',
      ],
      EN: [
        'Unlike ordinary draft beer flash-chilled through standard coils, Yeokjeon Halmaek Ice Beer undergoes 48 hours of stabilized cold-aging below 0°C.',
        'Paired with thick-walled crystal mugs kept in dedicated deep freezers, the instant pour triggers micro-crystallization across the head—locking in crisp carbonation and sub-zero refreshment until the very last sip.',
      ],
      CN: [
        '与普通仅通过酒机快速制冷的生啤不同，Yeokjeon Halmaek 雪花冰啤必须在 0°C 以下环境稳定熟成 48 小时。',
        '配合专用深度急冻的厚壁玻璃酒杯，倒酒瞬间激发出细腻冰晶泡沫层，不仅锁住麦芽鲜香，更将冰爽口感延续至最后一口。',
      ],
    },
  },
  {
    id: 'khong-gian-halmaek-red',
    image: MEDIA_ASSETS.signatureMugs,
    objectPos: 'center center',
    date: '02.06.2025',
    titles: {
      VN: 'KHÔNG GIAN HALMAEK RED – NÉT HÀN GIỮA PHỐ THỊ',
      EN: 'HALMAEK RED SPACE – A SLICE OF KOREA IN THE CITY',
      CN: 'HALMAEK RED 空间——繁华都市中的韩式街头风情',
    },
    excerpts: {
      VN: 'Sắc đỏ biểu tượng hòa quyện ánh đèn vàng ấm áp cho những buổi tối quây quần.',
      EN: 'Iconic crimson accents balanced with warm oak wood and inviting neighborhood warmth.',
      CN: '标志性炽热红搭配温暖木质灯光，营造令人放松的夜晚聚会氛围。',
    },
    bodies: {
      VN: [
        'Lấy cảm hứng từ những quán pocha nhộn nhịp trước ga tàu Iksan thập niên 80 nhưng được nâng tầm bằng ngôn ngữ thiết kế đương đại, không gian Halmaek mang sắc đỏ rực rỡ làm điểm nhấn trên nền tường gạch tối và bàn gỗ ấm.',
        'Dù là buổi hẹn hai người sau giờ tan tầm hay bữa tiệc đông đủ của cả nhóm bạn, từng góc bàn tại 138 Lê Lai đều được bố trí để tiếng cười và những câu chuyện lan tỏa tự nhiên nhất.',
      ],
      EN: [
        'Inspired by bustling 1980s pocha pubs outside Iksan Station and reimagined through modern architectural lines, Halmaek blends vivid crimson branding with dark charcoal brick and warm oak tables.',
        'Whether for an intimate after-work catch-up or a lively group celebration at 138 Le Lai, every booth is designed to keep conversation flowing.',
      ],
      CN: [
        '灵感源自八十年代益山火车站前热闹的韩式大排档，结合现代设计语言，以深邃炭黑砖墙与暖木餐桌衬托标志性的炽热红色视觉。',
        '无论是下班后的两人小酌，还是好友成群的狂欢夜，黎来街 138 号的每一张餐桌都为畅快交流而生。',
      ],
    },
  },
  {
    id: 'den-vi-bia-lanh',
    image: MEDIA_ASSETS.pubInterior,
    objectPos: 'center center',
    date: '20.06.2025',
    titles: {
      VN: 'ĐẾN VÌ BIA LẠNH, Ở LẠI VÌ THẤY THÂN QUEN',
      EN: 'COME FOR THE ICE BEER, STAY FOR THE FAMILIAR WARMTH',
      CN: '因冰啤而来，因家的温情而流连',
    },
    excerpts: {
      VN: 'Tinh thần "Bia Bà Ngoại" – giản dị, hào phóng và luôn đầy ắp tiếng cười.',
      EN: 'The "Grandma Beer" ethos—honest plates, generous portions, and welcoming company.',
      CN: '“外婆啤酒”的初心——朴实、慷慨、永远充满欢声笑语的夜宵餐桌。',
    },
    bodies: {
      VN: [
        'Tên gọi "Halmaek" (Halmae Maekju – Bia Bà Ngoại) không chỉ là lời tri ân với người sáng lập năm 1982, mà còn là lời hứa về sự hiếu khách: món ăn phải ngon, phần ăn phải hào phóng và giá cả luôn thân thiện để ai cũng có thể ghé lại mỗi tuần.',
        'Đó là lý do suốt hơn 4 thập kỷ, từ Iksan đến Seoul, Jakarta và nay là TP. Hồ Chí Minh, khách hàng luôn tìm thấy cảm giác như trở về nhà mỗi khi nâng ly.',
      ],
      EN: [
        'The name "Halmaek" (Grandma Beer) honors our 1982 roots and embodies a simple hospitality promise: bold comforting food, generous sharing portions, and welcoming prices.',
        'For over four decades—from Iksan to Seoul, Jakarta, and now Ho Chi Minh City—guests return not only for the -2°C beer, but for the unmistakable feeling of belonging.',
      ],
      CN: [
        '“Halmaek”（外婆啤酒）不仅致敬 1982 年的创立初心，更代表着外婆般的热情好客：美味地道、分量十足、价格亲民，让人每周都想再来坐坐。',
        '四十余年来，从益山到首尔、雅加达再到胡志明市，食客们每次举杯，都能感受到如归家般的熟悉与温暖。',
      ],
    },
  },
];

export interface BrandAwardSeed {
  year: string;
  sub: string;
  label: string;
  tone: 'crimson' | 'gold' | 'amber' | 'slate';
  image: string;
  title: Record<Language, string>;
  caption: Record<Language, string>;
}

export const BRAND_AWARDS: BrandAwardSeed[] = [
  {
    year: '2020–2026',
    sub: '7년 연속',
    label: '대한민국 프랜차이즈 대상',
    tone: 'crimson',
    image: '/assets/certificates/cert-1.jpg',
    title: {
      VN: 'Thương hiệu Nhượng quyền Xuất sắc 7 năm liên tiếp',
      EN: 'Korea Franchise Brand Award (7 Consecutive Years)',
      CN: '韩国特许经营大奖（连续 7 年）',
    },
    caption: {
      VN: 'Chứng nhận Thương hiệu Nhượng quyền tiêu biểu tại Hàn Quốc 7 năm liền (2020–2026).',
      EN: 'Awarded Korea Franchise Brand of Excellence for 7 consecutive years from 2020 to 2026.',
      CN: '连续七年（2020–2026）荣获大韩民国特许经营品牌大奖。',
    },
  },
  {
    year: '2020',
    sub: 'BEST BRAND',
    label: '대한민국 우수 브랜드 대상',
    tone: 'gold',
    image: '/assets/certificates/cert-2.jpg',
    title: {
      VN: 'Thương hiệu Xuất sắc của Năm 2020',
      EN: 'Korea Best Brand Award 2020',
      CN: '2020 韩国优秀品牌大奖',
    },
    caption: {
      VN: 'Vinh danh Thương hiệu Xuất sắc hàng đầu ngành ẩm thực & đồ uống Hàn Quốc.',
      EN: 'Recognized among Korea’s Best Brands in the food and beverage franchise sector.',
      CN: '获评韩国餐饮连锁行业年度优秀品牌大奖。',
    },
  },
  {
    year: '2020',
    sub: 'CUSTOMER SATISFACTION',
    label: '대한민국 소비자 만족 1위',
    tone: 'amber',
    image: '/assets/certificates/cert-3.jpg',
    title: {
      VN: 'Thương hiệu Khách hàng Hài lòng Số 1',
      EN: 'No.1 Customer Satisfaction Brand 2020',
      CN: '2020 韩国消费者满意度第一品牌',
    },
    caption: {
      VN: 'Xếp hạng Số 1 về mức độ hài lòng của thực khách trong hệ thống quán bia Hàn Quốc.',
      EN: 'Ranked #1 in Korean Consumer Satisfaction across the casual beer-pub category.',
      CN: '在韩式休闲啤酒屋类别中荣获消费者满意度第一名。',
    },
  },
  {
    year: '2019',
    sub: 'KOREA FRANCHISE',
    label: '한국프랜차이즈 산업발전 공로상',
    tone: 'slate',
    image: '/assets/certificates/cert-4.jpg',
    title: {
      VN: 'Giải thưởng Phát triển Ngành Nhượng quyền',
      EN: 'Korea Franchise Industry Development Award',
      CN: '韩国特许经营产业发展贡献奖',
    },
    caption: {
      VN: 'Bằng khen đóng góp phát triển bền vững ngành nhượng quyền thương hiệu Hàn Quốc.',
      EN: 'Official commendation for advancing Korea’s domestic and global franchise industry.',
      CN: '表彰在推动韩国特许经营产业发展方面作出的杰出贡献。',
    },
  },
];
