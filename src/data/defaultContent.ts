import { Language, TRANSLATIONS, TranslationSchema } from '../i18n/translations';
import {
  BRAND_AWARDS,
  DishItem,
  MEDIA_ASSETS,
  MENU_DISHES,
  NEWS_STORIES,
  NewsStory,
} from './brandData';

export interface AdminDishItem extends DishItem {
  hidden?: boolean;
}

export interface AdminNewsStory extends NewsStory {
  link?: string;
}

export interface AdminAwardItem {
  id: string;
  year: string;
  sub: string;
  label: string;
  tone: 'crimson' | 'gold' | 'amber' | 'slate';
  image?: string;
}

export interface AdminTestimonialItem {
  id: string;
  avatar: string;
  author: Record<Language, string>;
  role: Record<Language, string>;
  quote: Record<Language, string>;
}

export interface MenuHeroPhoto {
  id: string;
  url: string;
  alt: string;
}

export interface BestCarouselItem {
  id: string;
  url: string;
  krName: string;
  title: Record<Language, string>;
  dishId?: string;
}

export interface PatentFeatureItem {
  id: string;
  code: string;
  kr: string;
  title: Record<Language, string>;
  image: string;
}

export interface SeoPageConfig {
  homeTitle: string;
  homeDesc: string;
  menuTitle: string;
  menuDesc: string;
  brandTitle: string;
  brandDesc: string;
  ogImage: string;
}

export interface SiteSettings {
  hotline1: string;
  hotline2: string;
  email: string;
  mapsUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  zaloUrl: string;
  bookingTarget: 'modal' | 'tel' | 'zalo' | 'link';
  bookingCustomUrl: string;
  popupEnabled: boolean;
  popupLink: string;
  seo: Record<Language, SeoPageConfig>;
}

export interface SiteContent {
  media: {
    logo: string;
    favicon: string;
    heroBg: string;
    storyCard1: string;
    storyCard2: string;
    storyCard3: string;
    signatureMugs: string;
    expCard1: string;
    expCard2: string;
    expCard3: string;
    expCard4: string;
    pairingBanner: string;
    popupImage: string;
    brandHeroImage: string;
    brandPhilosophyImage: string;
  };
  mediaAlts: Record<string, string>;
  i18n: Record<Language, TranslationSchema>;
  dishes: AdminDishItem[];
  news: AdminNewsStory[];
  awards: AdminAwardItem[];
  testimonials: AdminTestimonialItem[];
  menuConfig: {
    heroPhotos: MenuHeroPhoto[];
    bestCarousel: BestCarouselItem[];
    patentFeatures: PatentFeatureItem[];
  };
  settings: SiteSettings;
  meta: {
    lastSaved: string | null;
    version: number;
  };
}

export function createDefaultContent(): SiteContent {
  return {
    media: {
      logo: MEDIA_ASSETS.logo,
      favicon: MEDIA_ASSETS.logo,
      heroBg: MEDIA_ASSETS.heroBg,
      storyCard1: MEDIA_ASSETS.spicyNoodles,
      storyCard2: MEDIA_ASSETS.braisedSeafood,
      storyCard3: MEDIA_ASSETS.crispyChicken,
      signatureMugs: MEDIA_ASSETS.signatureMugs,
      expCard1: MEDIA_ASSETS.heroBg,
      expCard2: MEDIA_ASSETS.spicyNoodles,
      expCard3: MEDIA_ASSETS.crispyChicken,
      expCard4: MEDIA_ASSETS.pubInterior,
      pairingBanner: MEDIA_ASSETS.pubInterior,
      popupImage: MEDIA_ASSETS.signatureMugs,
      brandHeroImage: MEDIA_ASSETS.heroBg,
      brandPhilosophyImage: MEDIA_ASSETS.pubInterior,
    },
    mediaAlts: {
      logo: 'Yeokjeon Halmaek Bia Bà Ngoại Logo',
      heroBg: 'Hai thực khách cụng ly Bia Tuyết Halmaek mát lạnh',
      storyCard1: 'Mì trộn cay Hàn Quốc cùng bia lạnh Halmaek',
      storyCard2: 'Hải sản và sườn om cay sốt đỏ Hàn Quốc',
      storyCard3: 'Gà chiên giòn sốt phô mai tỏi Halmaek',
      signatureMugs: 'Hai ly Bia Tuyết -2°C Halmaek với bọt đá mịn',
      expCard1: 'Thương hiệu Halmaek',
      expCard2: 'Menu Halmaek',
      expCard3: 'Nguyên liệu',
      expCard4: 'Không gian Halmaek',
      pairingBanner: 'Halmaek Pairing Banner',
      popupImage: 'Bia Tuyết Halmaek -2°C',
      brandHeroImage: 'Yeokjeon Halmaek 1982 Heritage',
      brandPhilosophyImage: 'Không gian ấm cúng Halmaek',
    },
    i18n: structuredClone(TRANSLATIONS),
    dishes: MENU_DISHES.map((d) => ({ ...structuredClone(d), hidden: false })),
    news: NEWS_STORIES.map((n) => ({ ...structuredClone(n), link: '' })),
    awards: BRAND_AWARDS.map((a, idx) => ({
      id: `award-${idx + 1}`,
      year: a.year,
      sub: a.sub,
      label: a.label,
      tone: a.tone as 'crimson' | 'gold' | 'amber' | 'slate',
      image: '',
    })),
    testimonials: [
      {
        id: 'test-1',
        avatar: MEDIA_ASSETS.heroBg,
        author: {
          VN: TRANSLATIONS.VN.testimonials.authorName,
          EN: TRANSLATIONS.EN.testimonials.authorName,
          CN: TRANSLATIONS.CN.testimonials.authorName,
        },
        role: {
          VN: TRANSLATIONS.VN.testimonials.authorRole,
          EN: TRANSLATIONS.EN.testimonials.authorRole,
          CN: TRANSLATIONS.CN.testimonials.authorRole,
        },
        quote: {
          VN: TRANSLATIONS.VN.testimonials.quotes[0],
          EN: TRANSLATIONS.EN.testimonials.quotes[0],
          CN: TRANSLATIONS.CN.testimonials.quotes[0],
        },
      },
      {
        id: 'test-2',
        avatar: MEDIA_ASSETS.pubInterior,
        author: {
          VN: TRANSLATIONS.VN.testimonials.authorName,
          EN: TRANSLATIONS.EN.testimonials.authorName,
          CN: TRANSLATIONS.CN.testimonials.authorName,
        },
        role: {
          VN: TRANSLATIONS.VN.testimonials.authorRole,
          EN: TRANSLATIONS.EN.testimonials.authorRole,
          CN: TRANSLATIONS.CN.testimonials.authorRole,
        },
        quote: {
          VN: TRANSLATIONS.VN.testimonials.quotes[1],
          EN: TRANSLATIONS.EN.testimonials.quotes[1],
          CN: TRANSLATIONS.CN.testimonials.quotes[1],
        },
      },
    ],
    menuConfig: {
      heroPhotos: [
        { id: 'mh-1', url: MEDIA_ASSETS.spicyNoodles, alt: 'Mì trộn cay Halmaek' },
        { id: 'mh-2', url: MEDIA_ASSETS.signatureMugs, alt: 'Bia Tuyết -2°C' },
        { id: 'mh-3', url: MEDIA_ASSETS.braisedSeafood, alt: 'Lẩu & món om cay' },
        { id: 'mh-4', url: MEDIA_ASSETS.crispyChicken, alt: 'Gà chiên phô mai tỏi' },
        { id: 'mh-5', url: MEDIA_ASSETS.heroBg, alt: 'Cụng ly Bia Tuyết' },
      ],
      bestCarousel: MENU_DISHES.slice(0, 11).map((d, i) => ({
        id: `best-${i + 1}`,
        url: d.image,
        krName: d.krName,
        title: { ...d.names },
        dishId: d.id,
      })),
      patentFeatures: [
        {
          id: 'pat-1',
          code: '01',
          kr: '48시간 저온 숙성',
          title: {
            VN: 'Ủ LẠNH -2°C TRONG 48 GIỜ',
            EN: '-2°C 48H SUB-ZERO AGING',
            CN: '-2°C 48小时低温熟成',
          },
          image: MEDIA_ASSETS.signatureMugs,
        },
        {
          id: 'pat-2',
          code: '02',
          kr: '급속 냉각 전용잔',
          title: {
            VN: 'LY THỦY TINH CẤP ĐÔNG SÂU',
            EN: 'DEEP-FROSTED CRYSTAL MUG',
            CN: '急冻厚壁玻璃酒杯',
          },
          image: MEDIA_ASSETS.heroBg,
        },
        {
          id: 'pat-3',
          code: '03',
          kr: '살얼음 거품 특허',
          title: {
            VN: 'TINH THỂ BỌT TUYẾT ĐỘC QUYỀN',
            EN: 'MICRO-CRYSTAL SNOW FOAM',
            CN: '专利微晶雪花泡沫',
          },
          image: MEDIA_ASSETS.spicyNoodles,
        },
        {
          id: 'pat-4',
          code: '04',
          kr: '최적의 안주 페어링',
          title: {
            VN: '60% MÓN HÀN · 40% MÓN VIỆT',
            EN: '60% KR · 40% VN ANJU PAIRING',
            CN: '60% 韩式 · 40% 越式绝配',
          },
          image: MEDIA_ASSETS.crispyChicken,
        },
      ],
    },
    settings: {
      hotline1: '0985 898 965',
      hotline2: '0969 559 951',
      email: 'admin@yeokjeonvn.com',
      mapsUrl: 'https://maps.app.goo.gl/U9j7JjXaq36S48rs8',
      facebookUrl: 'https://www.facebook.com/halmaekvn',
      instagramUrl: 'https://www.instagram.com/halmaek_vn/',
      tiktokUrl: 'https://www.tiktok.com/@halmaek_vn',
      youtubeUrl: 'https://www.youtube.com',
      zaloUrl: 'tel:0985898965',
      bookingTarget: 'modal',
      bookingCustomUrl: '',
      popupEnabled: true,
      popupLink: '',
      seo: {
        VN: {
          homeTitle: 'Halmaek Bia Bà Ngoại – Quán bia Hàn Quốc',
          homeDesc:
            'Yeokjeon Halmaek Bia Bà Ngoại – Quán bia Hàn Quốc khởi nguồn từ Iksan năm 1982 với tuyệt tác Bia Tuyết -2°C ủ lạnh 48 giờ.',
          menuTitle: 'Thực đơn Halmaek – Món nhắm chuẩn Hàn & Bia Tuyết -2°C',
          menuDesc:
            'Khám phá thực đơn 60% món Hàn, 40% món Việt cùng Bia Tuyết -2°C và Bia Dừa Tươi trứ danh.',
          brandTitle: 'Thương hiệu Yeokjeon Halmaek – Hành trình từ Iksan 1982',
          brandDesc:
            'Câu chuyện thương hiệu quán bia Hàn Quốc Yeokjeon Halmaek hơn 40 năm lịch sử và 1.000+ cửa hàng.',
          ogImage: MEDIA_ASSETS.heroBg,
        },
        EN: {
          homeTitle: 'Halmaek Grandma Beer – Authentic Korean Beer Pub',
          homeDesc:
            'Yeokjeon Halmaek Vietnam – Born in Iksan in 1982, home of -2°C Ice Beer and bold Korean pub cuisine.',
          menuTitle: 'Halmaek Menu – Korean Pub Plates & -2°C Ice Beer',
          menuDesc:
            'Explore signature Korean anju dishes, spicy stews, fried chicken, and -2°C Ice Beer.',
          brandTitle: 'Yeokjeon Halmaek Story – Heritage Since 1982',
          brandDesc:
            'From a small kitchen outside Iksan Station to over 1,000 Korean beer pubs worldwide.',
          ogImage: MEDIA_ASSETS.heroBg,
        },
        CN: {
          homeTitle: 'Halmaek 外婆的冰啤酒 – 韩国啤酒酒馆',
          homeDesc:
            '源自 1982 年韩国益山的 Yeokjeon Halmaek，匠心呈献 -2°C 雪花冰啤与地道韩式下酒菜。',
          menuTitle: 'Halmaek 精选菜单 – 韩式下酒菜与 -2°C 雪花冰啤',
          menuDesc: '探索 60% 韩式与 40% 越式人气美味，搭配招牌 -2°C 雪花冰啤。',
          brandTitle: 'Yeokjeon Halmaek 品牌故事 – 1982 年传承至今',
          brandDesc: '从益山火车站前小厨到全球千余家门店的四十年韩式欢聚传奇。',
          ogImage: MEDIA_ASSETS.heroBg,
        },
      },
    },
    meta: {
      lastSaved: null,
      version: 1,
    },
  };
}

export const DEFAULT_CONTENT: SiteContent = createDefaultContent();
