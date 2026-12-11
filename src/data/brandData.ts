import { Language } from '../i18n/translations.js';

export const MEDIA_ASSETS = {
  logo: '/assets/brand/logo-header.png',
  logoFooter: '/assets/brand/logo-footer.png',
  heroBg: '/src/assets/images/hero_clinking_beer_1796719669750.jpg',
  spicyNoodles: '/src/assets/images/dish_spicy_noodles_beer_1796719671447.jpg',
  braisedSeafood: '/src/assets/images/dish_braised_seafood_1796719670184.jpg',
  crispyChicken: '/src/assets/images/dish_crispy_chicken_cheese_1796719672531.jpg',
  signatureMugs: '/assets/brand/signature-mugs.jpg',
  /** transparent cut-out of the two mugs (used for dish cards) */
  brandIceMug: '/src/assets/images/signature_ice_beer_mugs_1796719674329.jpg',
  brandPatentImage: '/assets/brand/patent-certificate.png',
  signatureMugsCutout: '/src/assets/images/signature_ice_beer_mugs_1796719674329.jpg',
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
    image: MEDIA_ASSETS.signatureMugsCutout,
    objectPos: 'center center',
    isBest: true,
    price: '59.000₫',
    krName: '역전 살얼음맥주 (-2°C)',
    names: {
      VN: 'Bia tuyết',
      EN: 'Signature Ice Beer (-2°C)',
      KR: '시그니처 눈꽃 맥주 (-2°C)',
    },
    descriptions: {
      VN: 'Bia tươi ủ lạnh 48 giờ dưới 0°C, rót vào ly thủy tinh ướp đông sâu tạo lớp tinh thể đá tuyết mát lạnh sảng khoái.',
      EN: 'Draft beer cold-aged for 48 hours below 0°C and poured into deep-frosted mugs for an instant snowy crystal head.',
      KR: '0°C 이하에서 48시간 숙성한 생맥주를 급속 냉동 잔에 따르면 윗면에 부드러운 눈꽃 결정이 맺힙니다.',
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
      KR: '생코코넛 생맥주',
    },
    descriptions: {
      VN: 'Sự kết hợp độc đáo giữa bia tuyết mát lạnh và hương vị nước dừa tươi thanh ngọt, dễ uống, được thực khách Sài Gòn cực kỳ yêu thích.',
      EN: 'A signature fusion of icy draft beer and silky natural coconut aroma—refreshing, aromatic, and smooth.',
      KR: '시원한 생맥주와 달콤한 생코코넛의 절묘한 조화. 부드럽고 상쾌해 많은 손님이 사랑하는 메뉴입니다.',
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
      KR: '매콤 소고기 샤브샤브',
    },
    descriptions: {
      VN: 'Nước dùng cay nồng đậm vị xương hầm Hàn Quốc cùng thịt bò thái mỏng mềm ngọt, nấm tươi và rau cải thảo ăn kèm mì udon.',
      EN: 'Rich spicy Korean bone broth brimming with tender sliced beef brisket, seasonal mushrooms, cabbage, and udon noodles.',
      KR: '진한 한식 매운 사골 육수에 부드러운 소고기, 제철 채소와 버섯, 쫄깃한 우동 면을 더했습니다.',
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
      KR: '돼지귀 연골 & 한국식 치킨',
    },
    descriptions: {
      VN: 'Bộ đôi nhắm bia trứ danh: tai heo sần sật xào cay thơm lừng kết hợp gà chiên giòn rụm vàng ươm.',
      EN: 'A legendary beer-pub duo pairing smoky spicy crunchy pork ear cartilage with golden crispy boneless fried chicken.',
      KR: '클래식 안주 듀오: 매콤하고 아삭한 돼지귀 연골과 바삭한 순살 치킨의 환상 조합.',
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
      KR: '마늘 치즈 통닭',
    },
    descriptions: {
      VN: 'Gà ta nguyên con chiên giòn da, rưới sốt tỏi mật ong thơm lừng cùng chảo phô mai mozzarella kéo sợi béo ngậy.',
      EN: 'Crisp-skinned whole chicken served alongside bubbling mozzarella cheese fondue and roasted garlic sauce.',
      KR: '겉은 바삭, 속은 촉촉한 통닭에 쭉 늘어나는 모짜렐라 치즈와 진한 구운 마늘 소스를 곁들였습니다.',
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
      KR: '치즈 매운 돼지갈비찜',
    },
    descriptions: {
      VN: 'Sườn non hầm mềm tẩm sốt gochujang cay ngọt, cuộn cùng lớp phô mai tan chảy béo thơm trên chảo gang nóng hổi.',
      EN: 'Fall-off-the-bone back ribs glazed in sweet-spicy gochujang and wrapped in molten mozzarella on a sizzling skillet.',
      KR: '뼈에서 쏙 빠질 만큼 부드러운 돼지갈비를 한식 매운 양념에 버무리고 쭉 늘어나는 치즈를 얹었습니다.',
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
      KR: '된장 소갈비 전골',
    },
    descriptions: {
      VN: 'Nồi lẩu tương đậu truyền thống Hàn Quốc ninh cùng sườn bò hầm mềm, đậu hũ non, bí ngòi và ớt xanh cay dịu.',
      EN: 'Traditional fermented Korean soybean paste stew simmered with tender beef ribs, silky tofu, zucchini, and green chili.',
      KR: '전통 된장에 소갈비를 푹 끓이고 연두부, 애호박, 청양고추를 더해 국물이 깊고 고기 맛이 진합니다.',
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
      KR: '할머니표 수육 대짜 모둠',
    },
    descriptions: {
      VN: 'Ba rọi heo luộc thảo mộc thái lát dày mềm ngọt, ăn kèm kim chi củ cải giòn, tỏi ngâm và mắm tép Hàn Quốc.',
      EN: 'A generous platter of herb-simmered pork belly served with radish kimchi, pickled garlic, and fermented shrimp dip.',
      KR: '허브로 푹 삶은 삼겹살 수육을 푸짐하게 담고 아삭한 무김치, 마늘 슬라이스, 새우젓을 곁들였습니다.',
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
      KR: '수육 & 숯불 구운 배추',
    },
    descriptions: {
      VN: 'Thịt ba rọi luộc mềm quyện cùng bắp cải thảo nướng xém cạnh ngọt thanh và sốt tương ớt đặc trưng.',
      EN: 'Succulent sliced pork belly paired with caramelized charred napa cabbage leaves and house ssamjang.',
      KR: '부드러운 삼겹살 수육에 살짝 그을린 달큰한 구운 배추, 특제 쌈장을 함께 즐기세요.',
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
      KR: '통오징어 짜장 우동 떡볶이',
    },
    descriptions: {
      VN: 'Bánh gạo dai dẻo hòa quyện mì Chapaguri sốt tương đen cay nhẹ cùng mực ống nguyên con chiên giòn.',
      EN: 'Chewy rice cakes tossed in rich spicy black-bean Chapaguri glaze, topped with a crispy whole squid.',
      KR: '쫀득한 떡에 매콤 짜장 우동을 더하고 바삭한 통오징어 튀김을 올려 풍부한 맛을 냈습니다.',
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
      KR: '한국식 매운 비빔냉면 & 바삭 튀김',
    },
    descriptions: {
      VN: 'Mì dai trộn sốt ớt chua ngọt mát lạnh ăn cùng bắp cải thái sợi và thịt heo chiên giòn tan — món giải ngấy số 1.',
      EN: 'Chewy cold noodles tossed in tangy sweet-spicy gochujang dressing with crisp shredded cabbage and fried pork.',
      KR: '쫄깃한 냉면에 새콤달콤 매콤한 양념, 아삭한 양배추와 바삭한 튀김을 올려 느끼함을 잡아 줍니다.',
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
      KR: '들기름 장어 비빔면',
    },
    descriptions: {
      VN: 'Sợi mì kiều mạch thơm nức dầu vừng rang, kết hợp lươn nướng sốt teriyaki đậm đà và rong biển giòn.',
      EN: 'Fragrant buckwheat noodles dressed in toasted perilla oil, glazed grilled eel, and crisp roasted nori.',
      KR: '고소한 들기름에 비빈 메밀면에 양념 구이 장어와 바삭한 김가루를 곁들였습니다.',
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
      KR: '매운 뼈 없는 닭발 & 토르티야',
    },
    descriptions: {
      VN: 'Chân gà rút xương xào lửa lớn cay thơm, ăn kèm bánh tortilla nướng ấm và sốt kem tỏi béo dịu.',
      EN: 'Wok-charred spicy boneless chicken feet meant to be wrapped in warm flour tortillas with cool garlic crema.',
      KR: '센 불에 볶은 매운 순살 닭발을 따뜻한 토르티야에 싸서 마늘 크림 소스에 찍어 먹는 별미입니다.',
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
      KR: '오코노미야키 오징어볼',
    },
    descriptions: {
      VN: 'Bánh áp chảo giòn viền nhân viên mực dai ngọt, phủ sốt mayonnaise, cá bào nhảy múa và snack ăn vặt tráng miệng nhẹ.',
      EN: 'Crisp-edged savory pancake studded with bouncy squid balls, sweet glaze, creamy mayo, and bonito flakes.',
      KR: '겉은 바삭하고 속은 부드러운 오징어볼 전에 달콤한 데리야키 소스, 마요네즈, 춤추는 가쓰오부시를 올렸습니다.',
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
      KR: '48시간 영하 숙성, 무엇이 특별할까요',
    },
    excerpts: {
      VN: 'Bí mật tạo nên lớp tinh thể tuyết mịn màng ngay khi bia chạm thành ly.',
      EN: 'How controlled freezing creates delicate ice crystals the moment draft beer meets the glass.',
      KR: '맥주를 따르는 순간 부드러운 얼음 결정 거품이 맺히는 비결을 알아보세요.',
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
      KR: [
        '기계로 빠르게 차갑게만 만드는 일반 생맥주와 달리, 역전할머니맥주 눈꽃 맥주는 0°C 이하에서 48시간 안정적으로 숙성해야 합니다.',
        '깊이 급속 냉동한 두툼한 유리잔과 만나 따르는 순간 섬세한 얼음 결정 거품층이 생기고, 맥아의 풍미를 가두어 마지막 모금까지 시원함을 이어 줍니다.',
      ],
    },
  },
  {
    id: 'khong-gian-halmaek-red',
    image: MEDIA_ASSETS.signatureMugsCutout,
    objectPos: 'center center',
    date: '02.06.2025',
    titles: {
      VN: 'KHÔNG GIAN HALMAEK RED – NÉT HÀN GIỮA PHỐ THỊ',
      EN: 'HALMAEK RED SPACE – A SLICE OF KOREA IN THE CITY',
      KR: 'HALMAEK RED 공간 – 도심 속 한국 길거리 감성',
    },
    excerpts: {
      VN: 'Sắc đỏ biểu tượng hòa quyện ánh đèn vàng ấm áp cho những buổi tối quây quần.',
      EN: 'Iconic crimson accents balanced with warm oak wood and inviting neighborhood warmth.',
      KR: '시그니처 레드와 따뜻한 우드 조명이 편안한 저녁 모임 분위기를 만들어 줍니다.',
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
      KR: [
        '1980년대 익산역 앞 북적이던 한국 포장마차에서 영감을 받아, 현대적인 디자인 언어로 짙은 차콜 벽돌과 따뜻한 원목 테이블이 시그니처 레드를 돋보이게 합니다.',
        '퇴근 후 둘이 한잔하는 자리든 친구들과의 떠들썩한 밤이든, 레라이(Lê Lai) 138번지의 모든 테이블은 즐거운 대화를 위해 만들어졌습니다.',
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
      KR: '시원한 맥주에 끌려 오고, 집 같은 정겨움에 머무릅니다',
    },
    excerpts: {
      VN: 'Tinh thần "Bia Bà Ngoại" – giản dị, hào phóng và luôn đầy ắp tiếng cười.',
      EN: 'The "Grandma Beer" ethos—honest plates, generous portions, and welcoming company.',
      KR: '‘할머니 맥주’의 초심 – 소박하고 넉넉하며 웃음이 끊이지 않는 야식 테이블.',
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
      KR: [
        '‘할맥(Halmaek)’은 1982년 창업 정신에 대한 존경이자 할머니 같은 따뜻한 환대를 뜻합니다. 맛은 정통, 양은 푸짐, 가격은 부담 없이, 매주 다시 찾고 싶은 곳이죠.',
        '40여 년 동안 익산에서 서울, 자카르타, 호찌민시까지, 손님들은 잔을 들 때마다 집에 돌아온 듯한 익숙함과 따뜻함을 느낍니다.',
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
      KR: '한국 프랜차이즈 대상 (7년 연속)',
    },
    caption: {
      VN: 'Chứng nhận Thương hiệu Nhượng quyền tiêu biểu tại Hàn Quốc 7 năm liền (2020–2026).',
      EN: 'Awarded Korea Franchise Brand of Excellence for 7 consecutive years from 2020 to 2026.',
      KR: '7년 연속(2020–2026) 대한민국 프랜차이즈 브랜드 대상을 수상했습니다.',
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
      KR: '2020 한국 우수 브랜드 대상',
    },
    caption: {
      VN: 'Vinh danh Thương hiệu Xuất sắc hàng đầu ngành ẩm thực & đồ uống Hàn Quốc.',
      EN: 'Recognized among Korea’s Best Brands in the food and beverage franchise sector.',
      KR: '한국 외식 프랜차이즈 업계 올해의 우수 브랜드 대상에 선정되었습니다.',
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
      KR: '2020 한국 소비자 만족도 1위 브랜드',
    },
    caption: {
      VN: 'Xếp hạng Số 1 về mức độ hài lòng của thực khách trong hệ thống quán bia Hàn Quốc.',
      EN: 'Ranked #1 in Korean Consumer Satisfaction across the casual beer-pub category.',
      KR: '한국식 캐주얼 맥주 주점 부문에서 소비자 만족도 1위를 차지했습니다.',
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
      KR: '한국 프랜차이즈 산업 발전 공로상',
    },
    caption: {
      VN: 'Bằng khen đóng góp phát triển bền vững ngành nhượng quyền thương hiệu Hàn Quốc.',
      EN: 'Official commendation for advancing Korea’s domestic and global franchise industry.',
      KR: '한국 프랜차이즈 산업 발전에 기여한 탁월한 공로를 인정받았습니다.',
    },
  },
];
