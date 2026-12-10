import { Language, TRANSLATIONS, TranslationSchema } from '../i18n/translations.js';
import {
  BRAND_AWARDS,
  DishItem,
  MEDIA_ASSETS,
  MENU_DISHES,
  NEWS_STORIES,
  NewsStory,
} from './brandData.js';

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
  title?: Record<Language, string>;
  caption?: Record<Language, string>;
}

export interface ExperienceVideoConfig {
  videoUrl: string;
  posterUrl: string;
  caption: Record<Language, string>;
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
  /** Vimeo/YouTube/MP4 URL opened by the "Xem Video Bia Tuyết" button */
  signatureVideoUrl: string;
  /** Show the certificate gallery under the achievement stats (off = match the design) */
  showCertificates: boolean;
  seo: Record<Language, SeoPageConfig>;
}

export interface TableSpot {
  id: string;
  number: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
  seats: number;
  zone: string;
  zoneLabel?: Record<Language, string>;
  active: boolean;
  needsPlacement?: boolean;
}

export interface FloorConfig {
  id: 1 | 2;
  label: Record<Language, string>;
  image: string;
  aspectRatio?: string;
  tables: TableSpot[];
}

export interface BookingNotificationConfig {
  emailTo: string;
  telegramBotToken: string;
  telegramChatId: string;
  webhookUrl: string;
}

export interface EmailTemplateCopy {
  greeting: string;
  intro: string;
  cancelNote: string;
  footerNote: string;
}

export interface BookingConfig {
  enabled: boolean;
  layoutVersion?: number;
  emailRequired: boolean;
  durationMinutes: number;
  minNoticeMinutes: number;
  cancelBeforeMinutes: number;
  holdMinutes: number;
  maxTablesPerBooking: number;
  openingHours: {
    open: string;
    close: string;
  };
  floors: FloorConfig[];
  successMessage: Record<Language, string>;
  disabledMessage: Record<Language, string>;
  emailTemplates: Record<Language, EmailTemplateCopy>;
  notifications: BookingNotificationConfig;
}

export interface SiteContent {
  layoutVersion?: number;
  media: {
    logo: string;
    logoFooter: string;
    favicon: string;
    heroBg: string;
    storyCard1: string;
    storyCard2: string;
    storyCard3: string;
    signatureMugs: string;
    expCard1?: string;
    expCard2?: string;
    expCard3?: string;
    expCard4?: string;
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
  experienceVideo: ExperienceVideoConfig;
  menuConfig: {
    heroPhotos: MenuHeroPhoto[];
    bestCarousel: BestCarouselItem[];
    patentFeatures?: PatentFeatureItem[];
  };
  brandConfig: {
    patentFeatures: PatentFeatureItem[];
  };
  settings: SiteSettings;
  booking: BookingConfig;
  meta: {
    lastSaved: string | null;
    version: number;
  };
}

export function createDefaultBookingConfig(): BookingConfig {
  const floor1Tables: TableSpot[] = [
    { id: 'f1-01', number: 1, cx: 35.2, cy: 19.0, w: 8.0, h: 5.6, seats: 4, zone: '', active: true },
    { id: 'f1-02', number: 2, cx: 72.3, cy: 23.8, w: 5.0, h: 6.4, seats: 4, zone: '', active: true },
    { id: 'f1-03', number: 3, cx: 88.1, cy: 20.4, w: 5.8, h: 6.8, seats: 4, zone: '', active: true },
    { id: 'f1-04', number: 4, cx: 88.1, cy: 28.4, w: 5.8, h: 6.8, seats: 4, zone: '', active: true },
    { id: 'f1-05', number: 5, cx: 88.1, cy: 36.3, w: 5.8, h: 6.8, seats: 4, zone: '', active: true },
    ...[36.9, 42.3, 47.8, 53.4, 59.3, 64.7, 70.3, 75.8].map((cx, idx) => {
      const num = 6 + idx;
      return {
        id: `f1-${String(num).padStart(2, '0')}`,
        number: num,
        cx,
        cy: 37.1,
        w: 3.6,
        h: 19.2,
        seats: 8,
        zone: '',
        active: true,
      };
    }),
    ...[45.1, 50.0, 54.8, 59.6, 64.5, 69.4, 74.1, 79.0].map((cx, idx) => {
      const num = 14 + idx;
      return {
        id: `f1-${String(num).padStart(2, '0')}`,
        number: num,
        cx,
        cy: 58.9,
        w: 3.6,
        h: 6.2,
        seats: 4,
        zone: '',
        active: true,
      };
    }),
  ];

  const floor2Tables: TableSpot[] = [
    { id: 'f2-01', number: 1, cx: 30.4, cy: 22.4, w: 10.8, h: 5.0, seats: 12, zone: '', active: true, needsPlacement: false },
    { id: 'f2-02', number: 2, cx: 42.2, cy: 22.4, w: 7.5, h: 5.8, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-03', number: 3, cx: 30.4, cy: 29.3, w: 10.9, h: 4.8, seats: 12, zone: '', active: true, needsPlacement: false },
    { id: 'f2-04', number: 4, cx: 42.2, cy: 29.0, w: 7.6, h: 5.7, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-05', number: 5, cx: 30.4, cy: 35.9, w: 11.0, h: 5.0, seats: 12, zone: '', active: true, needsPlacement: false },
    { id: 'f2-06', number: 6, cx: 42.2, cy: 36.1, w: 7.7, h: 5.7, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-07', number: 7, cx: 47.0, cy: 33.5, w: 3.4, h: 6.0, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-08', number: 8, cx: 51.8, cy: 33.0, w: 3.5, h: 5.0, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-09', number: 9, cx: 56.9, cy: 33.3, w: 3.3, h: 6.2, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-10', number: 10, cx: 62.3, cy: 32.9, w: 3.3, h: 5.1, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-11', number: 11, cx: 67.6, cy: 33.3, w: 3.3, h: 6.3, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-12', number: 12, cx: 49.8, cy: 44.8, w: 3.3, h: 12.6, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-13', number: 13, cx: 54.6, cy: 44.7, w: 3.6, h: 12.5, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-14', number: 14, cx: 60.0, cy: 44.7, w: 3.6, h: 12.6, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-15', number: 15, cx: 64.8, cy: 44.8, w: 3.4, h: 12.7, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-16', number: 16, cx: 69.4, cy: 44.8, w: 3.5, h: 12.6, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-17', number: 17, cx: 74.1, cy: 44.9, w: 3.4, h: 12.4, seats: 8, zone: '', active: true, needsPlacement: false },
    { id: 'f2-18', number: 18, cx: 74.7, cy: 20.9, w: 3.6, h: 5.5, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-19', number: 19, cx: 74.6, cy: 27.3, w: 3.8, h: 5.7, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-20', number: 20, cx: 74.7, cy: 34.5, w: 3.6, h: 5.6, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-21', number: 21, cx: 81.7, cy: 19.2, w: 3.7, h: 4.4, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-22', number: 22, cx: 81.7, cy: 27.0, w: 3.7, h: 4.6, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-23', number: 23, cx: 81.8, cy: 34.2, w: 3.7, h: 4.8, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-24', number: 24, cx: 81.7, cy: 41.4, w: 3.6, h: 4.7, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-25', number: 25, cx: 81.7, cy: 48.3, w: 3.7, h: 3.9, seats: 4, zone: '', active: true, needsPlacement: false },
    { id: 'f2-26', number: 26, cx: 89.6, cy: 23.3, w: 4.6, h: 5.5, seats: 6, zone: '', active: true, needsPlacement: false },
    { id: 'f2-27', number: 27, cx: 89.7, cy: 31.1, w: 4.4, h: 5.3, seats: 6, zone: '', active: true, needsPlacement: false },
    { id: 'f2-28', number: 28, cx: 89.4, cy: 38.7, w: 4.8, h: 5.5, seats: 6, zone: '', active: true, needsPlacement: false },
  ];

  return {
    enabled: true,
    layoutVersion: 2,
    emailRequired: true,
    durationMinutes: 120,
    minNoticeMinutes: 180,
    cancelBeforeMinutes: 180,
    holdMinutes: 15,
    maxTablesPerBooking: 6,
    openingHours: {
      open: '10:00',
      close: '23:30',
    },
    floors: [
      {
        id: 1,
        label: { VN: 'Tầng 1', EN: '1st floor', CN: '一楼' },
        image: '/assets/floorplans/floor1.png',
        aspectRatio: '1984 / 1252',
        tables: floor1Tables,
      },
      {
        id: 2,
        label: { VN: 'Tầng 2', EN: '2nd floor', CN: '二楼' },
        image: '/assets/floorplans/floor2.png',
        aspectRatio: '2300 / 1408',
        tables: floor2Tables,
      },
    ],
    successMessage: {
      VN: 'Halmaek đã gửi email xác nhận và sẽ gọi lại trước giờ đến 3 tiếng để setup bàn chu đáo.',
      EN: 'Halmaek has sent a confirmation email and will call 3 hours before arrival to prepare your table.',
      CN: 'Halmaek 已发送订座确认邮件，并将在到店前 3 小时联系您确认并布置餐桌。',
    },
    disabledMessage: {
      VN: 'Vui lòng gọi hotline 0985 898 965 / 0969 559 951 để được giữ bàn trực tiếp.',
      EN: 'Please call hotline 0985 898 965 / 0969 559 951 to reserve a table.',
      CN: '请致电热线 0985 898 965 / 0969 559 951 联系门店订座。',
    },
    emailTemplates: {
      VN: {
        greeting: 'Xin chào {name}, cảm ơn bạn đã đặt bàn tại Yeokjeon Halmaek Bia Bà Ngoại!',
        intro: 'Đơn đặt bàn của bạn đã được ghi nhận thành công. Vui lòng giữ mã đặt bàn bên dưới để nhân viên xác nhận khi đến quán.',
        cancelNote: 'Hủy/đổi miễn phí trước giờ đến ít nhất 3 tiếng qua hotline 0985 898 965 / 0969 559 951 hoặc email admin@yeokjeonvn.com.',
        footerNote: 'Bàn được giữ trong 15 phút kể từ giờ hẹn. Hẹn gặp bạn bên những ly Bia Tuyết -2°C mát lạnh!',
      },
      EN: {
        greeting: 'Hello {name}, thank you for reserving a table at Yeokjeon Halmaek Bia Bà Ngoại!',
        intro: 'Your reservation has been logged. Please keep the booking code below to show our staff upon arrival.',
        cancelNote: 'Free change or cancellation at least 3 hours before arrival via hotline 0985 898 965 / 0969 559 951 or email admin@yeokjeonvn.com.',
        footerNote: 'Your table is held for 15 minutes after the booked time. See you soon for -2°C Ice Beer!',
      },
      CN: {
        greeting: '您好 {name}，感谢预订 Yeokjeon Halmaek 外婆的冰啤酒！',
        intro: '系统已记录您的订座信息。到店时请向工作人员出示以下订座码。',
        cancelNote: '到店前至少 3 小时可免费取消或更改，请致电 0985 898 965 / 0969 559 951 或发送邮件至 admin@yeokjeonvn.com。',
        footerNote: '桌位自预订时间起保留 15 分钟。期待与您共饮 -2°C 雪花冰啤！',
      },
    },
    notifications: {
      emailTo: 'admin@yeokjeonvn.com',
      telegramBotToken: '',
      telegramChatId: '',
      webhookUrl: '',
    },
  };
}

export function migrateBookingLayout(
  booking: BookingConfig,
  defaultBooking: BookingConfig = createDefaultBookingConfig()
): { booking: BookingConfig; migrated: boolean } {
  if ((booking.layoutVersion ?? 1) >= 2) {
    return { booking, migrated: false };
  }

  const defaultFloors = defaultBooking.floors;
  const existingFloor2 = booking.floors?.[1];
  const existingByNumber = new Map<number, TableSpot>();
  const existingById = new Map<string, TableSpot>();

  for (const tbl of existingFloor2?.tables || []) {
    existingByNumber.set(tbl.number, tbl);
    existingById.set(tbl.id, tbl);
  }

  const migratedFloor2Tables = defaultFloors[1].tables.map((defTbl) => {
    const prev = existingById.get(defTbl.id) || existingByNumber.get(defTbl.number);
    const keepAdminMeta = prev && prev.needsPlacement === false;
    if (!keepAdminMeta) {
      return { ...defTbl, needsPlacement: false };
    }
    return {
      ...defTbl,
      seats: prev.seats ?? defTbl.seats,
      zone: prev.zone ?? defTbl.zone,
      ...(prev.zoneLabel ? { zoneLabel: prev.zoneLabel } : {}),
      needsPlacement: false,
    };
  });

  const nextFloors = [...(booking.floors && booking.floors.length > 0 ? booking.floors : defaultFloors)];
  if (!nextFloors[0]) {
    nextFloors[0] = defaultFloors[0];
  } else {
    nextFloors[0] = {
      ...nextFloors[0],
      aspectRatio: nextFloors[0].aspectRatio || defaultFloors[0].aspectRatio,
    };
  }
  nextFloors[1] = {
    ...(existingFloor2 || defaultFloors[1]),
    id: 2,
    aspectRatio: existingFloor2?.aspectRatio || defaultFloors[1].aspectRatio,
    tables: migratedFloor2Tables,
  };

  return {
    booking: {
      ...booking,
      layoutVersion: 2,
      floors: nextFloors,
    },
    migrated: true,
  };
}

export function createDefaultContent(): SiteContent {
  const defaultPatentFeatures: PatentFeatureItem[] = [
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
  ];

  return {
    layoutVersion: 4,
    media: {
      logo: MEDIA_ASSETS.logo,
      logoFooter: MEDIA_ASSETS.logoFooter,
      favicon: MEDIA_ASSETS.logo,
      heroBg: MEDIA_ASSETS.heroBg,
      storyCard1: MEDIA_ASSETS.spicyNoodles,
      storyCard2: MEDIA_ASSETS.braisedSeafood,
      storyCard3: MEDIA_ASSETS.crispyChicken,
      signatureMugs: MEDIA_ASSETS.signatureMugs,
      pairingBanner: MEDIA_ASSETS.pubInterior,
      popupImage: MEDIA_ASSETS.signatureMugs,
      brandHeroImage: MEDIA_ASSETS.heroBg,
      brandPhilosophyImage: MEDIA_ASSETS.pubInterior,
    },
    mediaAlts: {
      logo: 'Yeokjeon Halmaek Bia Bà Ngoại Logo',
      logoFooter: 'Yeokjeon Halmaek Bia Bà Ngoại Logo (Footer)',
      heroBg: 'Hai thực khách cụng ly Bia Tuyết Halmaek mát lạnh',
      storyCard1: 'Mì trộn cay Hàn Quốc cùng bia lạnh Halmaek',
      storyCard2: 'Hải sản và sườn om cay sốt đỏ Hàn Quốc',
      storyCard3: 'Gà chiên giòn sốt phô mai tỏi Halmaek',
      signatureMugs: 'Hai ly Bia Tuyết -2°C Halmaek với bọt đá mịn',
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
      tone: a.tone,
      image: a.image,
      title: { ...a.title },
      caption: { ...a.caption },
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
    experienceVideo: {
      videoUrl: '',
      posterUrl: MEDIA_ASSETS.pubInterior,
      caption: {
        VN: '',
        EN: '',
        CN: '',
      },
    },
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
    },
    brandConfig: {
      patentFeatures: defaultPatentFeatures,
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
      signatureVideoUrl:
        'https://player.vimeo.com/video/868641801?quality=1080p&autopause=0&playsinline=1&autoplay=1&loop=1&muted=1&background=1',
      showCertificates: false,
      seo: {
        VN: {
          homeTitle: 'Halmaek Bia Bà Ngoại – Quán bia Hàn Quốc',
          homeDesc:
            'Yeokjeon Halmaek Bia Bà Ngoại – Quán bia Hàn Quốc khởi nguồn từ Iksan năm 1982 với tuyệt tác Bia Tuyết -2°C ủ lạnh 48 giờ.',
          menuTitle: 'Thực đơn Halmaek – Món ngon cho tiệc bia & Bia Tuyết -2°C',
          menuDesc:
            'Khám phá thực đơn 60% món Hàn, 40% món Việt cùng Bia Tuyết -2°C và Bia Dừa Tươi trứ danh.',
          brandTitle: 'Câu chuyện Halmaek – Hành trình từ Iksan 1982',
          brandDesc:
            'Câu chuyện thương hiệu quán bia Hàn Quốc Yeokjeon Halmaek hơn 40 năm lịch sử và 1.000+ cửa hàng.',
          ogImage: MEDIA_ASSETS.heroBg,
        },
        EN: {
          homeTitle: 'Halmaek Grandma Beer – Authentic Korean Beer Pub',
          homeDesc:
            'Yeokjeon Halmaek Vietnam – Born in Iksan in 1982, home of -2°C Ice Beer and bold Korean pub cuisine.',
          menuTitle: 'Halmaek Menu – Beer Party Favorites & -2°C Ice Beer',
          menuDesc:
            'Explore signature Korean anju dishes, spicy stews, fried chicken, and -2°C Ice Beer.',
          brandTitle: 'Halmaek Brand Story – Heritage Since 1982',
          brandDesc:
            'From a small kitchen outside Iksan Station to over 1,000 Korean beer pubs worldwide.',
          ogImage: MEDIA_ASSETS.heroBg,
        },
        CN: {
          homeTitle: 'Halmaek 外婆的冰啤酒 – 韩国啤酒酒馆',
          homeDesc:
            '源自 1982 年韩国益山的 Yeokjeon Halmaek，匠心呈献 -2°C 雪花冰啤与地道韩式下酒菜。',
          menuTitle: 'Halmaek 精选菜单 – 啤酒聚会佳肴与 -2°C 雪花冰啤',
          menuDesc: '探索 60% 韩式与 40% 越式人气美味，搭配招牌 -2°C 雪花冰啤。',
          brandTitle: 'Halmaek 品牌故事 – 1982 年传承至今',
          brandDesc: '从益山火车站前小厨到全球千余家门店的四十年韩式欢聚传奇。',
          ogImage: MEDIA_ASSETS.heroBg,
        },
      },
    },
    booking: createDefaultBookingConfig(),
    meta: {
      lastSaved: null,
      version: 1,
    },
  };
}

function mergeBookingPageSection(
  def: TranslationSchema['bookingPage'],
  inc?: Partial<TranslationSchema['bookingPage']>
): TranslationSchema['bookingPage'] {
  if (!inc) return def;
  return {
    ...def,
    ...inc,
    form: { ...def.form, ...(inc.form || {}) },
    map: { ...def.map, ...(inc.map || {}) },
    errors: { ...def.errors, ...(inc.errors || {}) },
    success: { ...def.success, ...(inc.success || {}) },
    disabledNotice: { ...def.disabledNotice, ...(inc.disabledNotice || {}) },
    process: {
      ...def.process,
      ...(inc.process || {}),
      steps:
        Array.isArray(inc.process?.steps) && inc.process.steps.length > 0
          ? inc.process.steps
          : def.process.steps,
    },
    cancellation: {
      ...def.cancellation,
      ...(inc.cancellation || {}),
      items:
        Array.isArray(inc.cancellation?.items) && inc.cancellation.items.length > 0
          ? inc.cancellation.items
          : def.cancellation.items,
    },
    lookupModal: { ...def.lookupModal, ...(inc.lookupModal || {}) },
  };
}

type LegacyLangShape = Partial<TranslationSchema> & {
  partners?: { headingWhite?: string; headingRed?: string; description?: string };
};

function mergeLangWithMigration(
  lang: Language,
  defLang: TranslationSchema,
  rawLang: LegacyLangShape | undefined,
  needsV3Migration: boolean
): TranslationSchema {
  const inc = (rawLang || {}) as LegacyLangShape;

  // Migrate partners -> achievements (preserving custom description if present)
  const legacyPartners = inc.partners;
  const rawAchievements = inc.achievements;
  const achievements = {
    headingWhite: needsV3Migration
      ? defLang.achievements.headingWhite
      : rawAchievements?.headingWhite ?? defLang.achievements.headingWhite,
    headingRed: needsV3Migration
      ? defLang.achievements.headingRed
      : rawAchievements?.headingRed ?? defLang.achievements.headingRed,
    description:
      rawAchievements?.description ??
      legacyPartners?.description ??
      defLang.achievements.description,
    stat1Value: rawAchievements?.stat1Value ?? defLang.achievements.stat1Value,
    stat1Label: rawAchievements?.stat1Label ?? defLang.achievements.stat1Label,
    stat2Value: rawAchievements?.stat2Value ?? defLang.achievements.stat2Value,
    stat2Label: rawAchievements?.stat2Label ?? defLang.achievements.stat2Label,
    stat2Sub: rawAchievements?.stat2Sub ?? defLang.achievements.stat2Sub,
  };

  // Story
  const story = {
    ...defLang.story,
    ...(inc.story || {}),
    ...(needsV3Migration
      ? {
          menuCardTitle: defLang.story.menuCardTitle,
          storeHighlight: inc.story?.storeHighlight || defLang.story.storeHighlight,
        }
      : {}),
  };

  // Experience
  const experience = {
    ...defLang.experience,
    ...(inc.experience || {}),
    videoPlaceholder: inc.experience?.videoPlaceholder || defLang.experience.videoPlaceholder,
  };

  // Testimonials
  const testimonials = {
    ...defLang.testimonials,
    ...(inc.testimonials || {}),
    ratingCaption: inc.testimonials?.ratingCaption || defLang.testimonials.ratingCaption,
  };

  // Footer
  const footer = {
    ...defLang.footer,
    ...(inc.footer || {}),
    aboutLinks: { ...defLang.footer.aboutLinks, ...(inc.footer?.aboutLinks || {}) },
    serviceLinks: { ...defLang.footer.serviceLinks, ...(inc.footer?.serviceLinks || {}) },
    watermark: needsV3Migration
      ? defLang.footer.watermark
      : inc.footer?.watermark || defLang.footer.watermark,
  };

  // MenuPage
  const rawMenuPage = inc.menuPage;
  const menuPage = {
    ...defLang.menuPage,
    ...(rawMenuPage || {}),
    categories: { ...defLang.menuPage.categories, ...(rawMenuPage?.categories || {}) },
    ...(needsV3Migration
      ? {
          titleBottom: defLang.menuPage.titleBottom,
          titleHighlight: defLang.menuPage.titleHighlight,
          bestTitle: defLang.menuPage.bestTitle,
        }
      : {}),
  };
  delete menuPage.patentEyebrow;
  delete menuPage.patentHeading;
  delete menuPage.patentSub;
  delete menuPage.patentDesc;

  // AboutPage
  const rawAboutPage = inc.aboutPage;
  const existingMilestones = Array.isArray(rawAboutPage?.milestones)
    ? [...rawAboutPage.milestones]
    : [...defLang.aboutPage.milestones];
  if (needsV3Migration && !existingMilestones.some((m) => String(m.year).trim() === '2026')) {
    const milestone2026 = defLang.aboutPage.milestones.find((m) => m.year === '2026');
    if (milestone2026) {
      existingMilestones.push({ ...milestone2026 });
    }
  }

  const aboutPage = {
    ...defLang.aboutPage,
    ...(rawAboutPage || {}),
    stats: { ...defLang.aboutPage.stats, ...(rawAboutPage?.stats || {}) },
    milestones: existingMilestones,
    ...(needsV3Migration
      ? {
          headingWhite: defLang.aboutPage.headingWhite,
          headingRed: '',
        }
      : {}),
    patentEyebrow:
      rawAboutPage?.patentEyebrow || rawMenuPage?.patentEyebrow || defLang.aboutPage.patentEyebrow,
    patentHeading:
      rawAboutPage?.patentHeading || rawMenuPage?.patentHeading || defLang.aboutPage.patentHeading,
    patentSub: rawAboutPage?.patentSub || rawMenuPage?.patentSub || defLang.aboutPage.patentSub,
    patentDesc: rawAboutPage?.patentDesc || rawMenuPage?.patentDesc || defLang.aboutPage.patentDesc,
  };

  const merged: TranslationSchema = {
    ...defLang,
    ...inc,
    nav: { ...defLang.nav, ...(inc.nav || {}) },
    hero: { ...defLang.hero, ...(inc.hero || {}) },
    story,
    signature: { ...defLang.signature, ...(inc.signature || {}) },
    experience,
    testimonials,
    cta: { ...defLang.cta, ...(inc.cta || {}) },
    news: { ...defLang.news, ...(inc.news || {}) },
    achievements,
    newsletter: { ...defLang.newsletter, ...(inc.newsletter || {}) },
    footer,
    floating: { ...defLang.floating, ...(inc.floating || {}) },
    popup: { ...defLang.popup, ...(inc.popup || {}) },
    bookingModal: { ...defLang.bookingModal, ...(inc.bookingModal || {}) },
    videoModal: { ...defLang.videoModal, ...(inc.videoModal || {}) },
    menuPage,
    aboutPage,
    bookingPage: mergeBookingPageSection(defLang.bookingPage, inc.bookingPage),
  };

  // Strip deprecated partners key if it came from old content.json
  delete (merged as unknown as Record<string, unknown>).partners;
  // Clean ratio fields if migrated
  if (needsV3Migration) {
    delete merged.signature.ratioLabel;
    delete merged.signature.ratioKorean;
    delete merged.signature.ratioVietnamese;
  }
  void lang;
  return merged;
}

export function mergeAndMigrateSiteContent(
  partial: Partial<SiteContent> | null | undefined
): { content: SiteContent; migrated: boolean } {
  const defaults = createDefaultContent();
  if (!partial || typeof partial !== 'object') {
    return { content: defaults, migrated: false };
  }

  const clean = structuredClone(partial) as Partial<SiteContent> & { _sync?: unknown };
  delete clean._sync;

  const currentLayoutVer = clean.layoutVersion ?? 2;
  const needsV3Migration = currentLayoutVer < 3;
  const needsV4Migration = currentLayoutVer < 4;

  const bookingMigration = migrateBookingLayout(
    {
      ...defaults.booking,
      ...(clean.booking || {}),
      layoutVersion: clean.booking
        ? (clean.booking.layoutVersion ?? 1)
        : defaults.booking.layoutVersion,
      openingHours: {
        ...defaults.booking.openingHours,
        ...(clean.booking?.openingHours || {}),
      },
      floors:
        clean.booking?.floors && clean.booking.floors.length > 0
          ? clean.booking.floors
          : defaults.booking.floors,
      successMessage: {
        ...defaults.booking.successMessage,
        ...(clean.booking?.successMessage || {}),
      },
      disabledMessage: {
        ...defaults.booking.disabledMessage,
        ...(clean.booking?.disabledMessage || {}),
      },
      emailTemplates: {
        VN: {
          ...defaults.booking.emailTemplates.VN,
          ...(clean.booking?.emailTemplates?.VN || {}),
        },
        EN: {
          ...defaults.booking.emailTemplates.EN,
          ...(clean.booking?.emailTemplates?.EN || {}),
        },
        CN: {
          ...defaults.booking.emailTemplates.CN,
          ...(clean.booking?.emailTemplates?.CN || {}),
        },
      },
      notifications: {
        ...defaults.booking.notifications,
        ...(clean.booking?.notifications || {}),
      },
    },
    defaults.booking
  );

  const migratedAwards: AdminAwardItem[] =
    Array.isArray(clean.awards) && clean.awards.length > 0
      ? clean.awards.map((award, idx) => {
          const defAward = defaults.awards[idx];
          const hasImage = typeof award.image === 'string' && award.image.trim().length > 0;
          return {
            ...award,
            image: hasImage ? award.image : defAward?.image || `/assets/certificates/cert-${(idx % 4) + 1}.jpg`,
            title: award.title || defAward?.title || { VN: award.label, EN: award.label, CN: award.label },
            caption: award.caption || defAward?.caption || { VN: award.sub, EN: award.sub, CN: award.sub },
          };
        })
      : defaults.awards;

  const legacyPatentFeatures = clean.menuConfig?.patentFeatures;
  const brandPatentFeatures =
    clean.brandConfig?.patentFeatures && clean.brandConfig.patentFeatures.length > 0
      ? clean.brandConfig.patentFeatures
      : legacyPatentFeatures && legacyPatentFeatures.length > 0
      ? legacyPatentFeatures
      : defaults.brandConfig.patentFeatures;

  const nextMenuConfig = {
    ...defaults.menuConfig,
    ...(clean.menuConfig || {}),
  };
  delete nextMenuConfig.patentFeatures;

  const nextSeo = {
    VN: { ...defaults.settings.seo.VN, ...(clean.settings?.seo?.VN || {}) },
    EN: { ...defaults.settings.seo.EN, ...(clean.settings?.seo?.EN || {}) },
    CN: { ...defaults.settings.seo.CN, ...(clean.settings?.seo?.CN || {}) },
  };
  if (needsV3Migration) {
    if (/Yeokjeon Halmaek/i.test(nextSeo.VN.brandTitle)) nextSeo.VN.brandTitle = defaults.settings.seo.VN.brandTitle;
    if (/Yeokjeon Halmaek/i.test(nextSeo.EN.brandTitle)) nextSeo.EN.brandTitle = defaults.settings.seo.EN.brandTitle;
    if (/Yeokjeon Halmaek/i.test(nextSeo.CN.brandTitle)) nextSeo.CN.brandTitle = defaults.settings.seo.CN.brandTitle;
    if (/bữa bia/i.test(nextSeo.VN.menuTitle)) nextSeo.VN.menuTitle = defaults.settings.seo.VN.menuTitle;
  }

  const nextMedia = { ...defaults.media, ...(clean.media || {}) };
  const nextExperienceVideo: ExperienceVideoConfig = {
    videoUrl: clean.experienceVideo?.videoUrl ?? defaults.experienceVideo.videoUrl,
    posterUrl:
      clean.experienceVideo?.posterUrl ||
      clean.media?.expCard4 ||
      defaults.experienceVideo.posterUrl,
    caption: {
      VN: clean.experienceVideo?.caption?.VN ?? defaults.experienceVideo.caption.VN,
      EN: clean.experienceVideo?.caption?.EN ?? defaults.experienceVideo.caption.EN,
      CN: clean.experienceVideo?.caption?.CN ?? defaults.experienceVideo.caption.CN,
    },
  };

  const merged: SiteContent = {
    ...defaults,
    ...clean,
    layoutVersion: 4,
    media: nextMedia,
    mediaAlts: { ...defaults.mediaAlts, ...(clean.mediaAlts || {}) },
    i18n: {
      VN: mergeLangWithMigration('VN', defaults.i18n.VN, clean.i18n?.VN, needsV3Migration),
      EN: mergeLangWithMigration('EN', defaults.i18n.EN, clean.i18n?.EN, needsV3Migration),
      CN: mergeLangWithMigration('CN', defaults.i18n.CN, clean.i18n?.CN, needsV3Migration),
    },
    awards: migratedAwards,
    experienceVideo: nextExperienceVideo,
    menuConfig: nextMenuConfig,
    brandConfig: {
      patentFeatures: brandPatentFeatures,
    },
    settings: {
      ...defaults.settings,
      ...(clean.settings || {}),
      seo: nextSeo,
    },
    booking: bookingMigration.booking,
    meta: {
      ...defaults.meta,
      ...(clean.meta || {}),
    },
  };

  // ---- v4 migration (Dec 2026 revision): refresh texts/logos changed by the client, once ----
  if (needsV4Migration) {
    (['VN', 'EN', 'CN'] as Language[]).forEach((lg) => {
      const d = defaults.i18n[lg];
      const m = merged.i18n[lg];
      m.nav.media = d.nav.media;
      m.story.description = d.story.description;
      m.signature.title = d.signature.title;
      m.signature.description = d.signature.description;
      m.signature.watchVideo = d.signature.watchVideo;
      m.newsletter.subtitle = d.newsletter.subtitle;
      m.menuPage.pairingTitle1 = d.menuPage.pairingTitle1;
      m.menuPage.pairingTitle2 = d.menuPage.pairingTitle2;
      m.menuPage.pairingDesc = d.menuPage.pairingDesc;
      m.aboutPage.patentHeading = d.aboutPage.patentHeading;
      m.aboutPage.patentSub = d.aboutPage.patentSub;
      m.achievements = { ...m.achievements, ...d.achievements, description: m.achievements.description };
    });
    merged.media.logo = defaults.media.logo;
    merged.media.logoFooter = defaults.media.logoFooter;
    merged.media.favicon = defaults.media.favicon;
    merged.mediaAlts.logoFooter = defaults.mediaAlts.logoFooter;
  }

  return {
    content: merged,
    migrated: needsV3Migration || needsV4Migration || bookingMigration.migrated,
  };
}

export const DEFAULT_CONTENT: SiteContent = createDefaultContent();
