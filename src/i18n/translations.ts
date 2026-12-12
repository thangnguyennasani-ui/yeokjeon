export type Language = 'VN' | 'EN' | 'KR';

export interface TranslationSchema {
  nav: {
    brand: string;
    menu: string;
    media: string;
    blog: string;
    bookNow: string;
  };
  hero: {
    eyebrow: string;
    titleTop: string;
    titleBottom: string;
    description: string;
    cta: string;
  };
  marquee: string[];
  story: {
    eyebrow: string;
    headingWhite: string;
    headingRed: string;
    description: string;
    storeHighlight: string;
    menuCardEyebrow: string;
    menuCardTitle: string;
    menuCardDesc: string;
    menuCardBtn: string;
  };
  signature: {
    headingTop: string;
    headingBottomWhite: string;
    headingBottomRed: string;
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    badgeTitle: string;
    badgeSub: string;
    ratioLabel?: string;
    ratioKorean?: string;
    ratioVietnamese?: string;
    watchVideo: string;
    bestMenuTitle: string;
  };
  experience: {
    eyebrow: string;
    headingDark: string;
    headingWhite: string;
    videoPlaceholder: string;
    card1Title?: string;
    card1Desc?: string;
    card2Title?: string;
    card3Title?: string;
    card4Title?: string;
    card4Desc?: string;
  };
  testimonials: {
    eyebrow: string;
    headingStart: string;
    headingRed: string;
    headingEnd: string;
    ratingCaption: string;
    description: string;
    authorName: string;
    authorRole: string;
    quotes: [string, string];
    igBioLine1: string;
    igBioLine2: string;
    igPostsLabel: string;
    igFollowersLabel: string;
    igFollowingLabel: string;
    igFollowBtn: string;
    igMessageBtn: string;
    igContactBtn: string;
  };
  cta: {
    eyebrow: string;
    heading: string;
    description: string;
    menuBtn: string;
    bookBtn: string;
  };
  news: {
    eyebrow: string;
    headingWhite: string;
    headingRed: string;
    subtitle: string;
    readMore: string;
    closeModal: string;
  };
  achievements: {
    headingWhite: string;
    headingRed: string;
    description: string;
    stat1Value: string;
    stat1Label: string;
    stat2Value: string;
    stat2Label: string;
    stat2Sub: string;
  };
  newsletter: {
    headingWhite: string;
    headingRed: string;
    subtitle: string;
    placeholder: string;
    submit: string;
    success: string;
    invalid: string;
  };
  footer: {
    tagline: string;
    watermark: string;
    aboutTitle: string;
    aboutLinks: {
      story: string;
      iceBeer: string;
      experience: string;
      news: string;
    };
    servicesTitle: string;
    serviceLinks: {
      menu: string;
      booking: string;
      notices: string;
    };
    contactTitle: string;
    hotlineLabel: string;
    emailLabel: string;
    addressLabel: string;
    addressValue: string;
    viewMap: string;
    copyright: string;
  };
  floating: {
    hotlineLabel: string;
    bookingLabel: string;
    topLabel: string;
  };
  popup: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cta: string;
    dismissToday: string;
    close: string;
  };
  bookingModal: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    dateLabel: string;
    timeLabel: string;
    guestsLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    branchLabel: string;
    submit: string;
    successTitle: string;
    successDesc: string;
    done: string;
    errorRequired: string;
  };
  videoModal: {
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    close: string;
  };
  menuPage: {
    titleTop: string;
    titleBottom: string;
    titleHighlight: string;
    bestEyebrow: string;
    bestTitle: string;
    bestDesc: string;
    pairingTitle1: string;
    pairingTitle2: string;
    pairingDesc: string;
    menuEyebrow: string;
    menuHeadingWhite: string;
    menuHeadingRed: string;
    categories: {
      all: string;
      main: string;
      side: string;
      dry: string;
      dessert: string;
      rice: string;
      drinks: string;
    };
    patentEyebrow?: string;
    patentHeading?: string;
    patentSub?: string;
    patentDesc?: string;
    dishOrderBtn: string;
    dishCloseBtn: string;
    priceNote: string;
  };
  aboutPage: {
    eyebrow: string;
    headingWhite: string;
    headingRed: string;
    lead: string;
    stats: {
      foundedYear: string;
      foundedLabel: string;
      historyYears: string;
      historyLabel: string;
      storesCount: string;
      storesLabel: string;
      beerTemp: string;
      beerTempLabel: string;
    };
    philosophyTitle: string;
    philosophyDesc: string;
    timelineTitle: string;
    milestones: {
      year: string;
      title: string;
      desc: string;
    }[];
    patentEyebrow: string;
    patentHeading: string;
    patentSub: string;
    patentDesc: string;
    iceFeature1Title: string;
    iceFeature1Desc: string;
    iceFeature2Title: string;
    iceFeature2Desc: string;
    iceLeftTitle: string;
    iceCaption: string;
    icePatentTitle: string;
    iceIcons: {
      label: string;
      value: string;
      sub: string;
    }[];
    faq: {
      title1: string;
      title2: string;
      answerLabel: string;
      items: { q: string; a: string }[];
    };
  };
  bookingPage: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    floorLabel: string;
    tablesCountUnit: string;
    seatsUnit: string;
    form: {
      floorLabel: string;
      nameLabel: string;
      namePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      guestsLabel: string;
      dateTimeLabel: string;
      preferenceLabel: string;
      preferenceHint: string;
      prefNone: string;
      prefNearBar: string;
      prefOutdoor: string;
      tableNumbersLabel: string;
      tableNumbersPlaceholder: string;
      notesLabel: string;
      notesPlaceholder: string;
      submitBtn: string;
      submittingBtn: string;
      resetBtn: string;
    };
    map: {
      legendAvailable: string;
      legendSelected: string;
      legendBooked: string;
      legendTooSmall: string;
      suggestBtn: string;
      mobileContinue: string;
      bookedTooltip: string;
      tooSmallTooltip: string;
      capacityWarning: string;
    };
    errors: {
      nameInvalid: string;
      phoneInvalid: string;
      emailRequired: string;
      emailInvalid: string;
      timePast: string;
      timeNotice: string;
      timeHours: string;
      maxTables: string;
      tableInvalid: string;
      tableBooked: string;
      deselectedNotice: string;
      noSuggestion: string;
    };
    success: {
      title: string;
      codeLabel: string;
      hotlineNote: string;
      bookAnotherBtn: string;
      homeBtn: string;
      addCalendarBtn: string;
    };
    disabledNotice: {
      title: string;
      desc: string;
    };
    process: {
      eyebrow: string;
      title: string;
      subtitle: string;
      steps: {
        title: string;
        desc: string;
      }[];
      note: string;
    };
    cancellation: {
      eyebrow: string;
      title: string;
      subtitle: string;
      items: {
        title: string;
        desc: string;
      }[];
      contactTitle: string;
      contactDesc: string;
      callHotlineBtn: string;
      emailCancelBtn: string;
      lookupLink: string;
    };
    lookupModal: {
      title: string;
      subtitle: string;
      codeLabel: string;
      codePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      searchBtn: string;
      searchingBtn: string;
      notFoundError: string;
      rateLimitedError: string;
      cancelBtn: string;
      confirmTitle: string;
      confirmDesc: string;
      confirmCancelBtn: string;
      keepBookingBtn: string;
      tooLateMsg: string;
      cancelledBadge: string;
      cancelSuccessMsg: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  VN: {
    nav: {
      brand: 'THƯƠNG HIỆU',
      menu: 'MENU',
      media: 'CẢM NHẬN',
      blog: 'BLOG',
      bookNow: 'Đặt bàn ngay',
    },
    hero: {
      eyebrow: 'QUÁN BIA HÀN QUỐC - 한국 맥주 주점',
      titleTop: 'HALMAEK',
      titleBottom: 'BIA BÀ NGOẠI',
      description:
        'Hương vị Hàn Quốc, những món ăn gần gũi và không gian dành cho những cuộc gặp gỡ đáng nhớ.',
      cta: 'Khám phá menu',
    },
    marquee: [
      'BIA LẠNH ĐÚNG ĐIỆU',
      'MÓN NGON CHUẨN HÀN',
      'GẶP NHAU Ở HALMAEK',
      '오늘도, 할맥!',
    ],
    story: {
      eyebrow: 'TỪ IKSAN, HÀN QUỐC · 1982',
      headingWhite: 'CÂU CHUYỆN THƯƠNG HIỆU',
      headingRed: 'YEOKJEON HALMAEK',
      description:
        'Từ một gian bếp ngay trước nhà ga Iksan, Hàn Quốc tồn tại suốt 40 năm. Hiện nay, chuỗi nhà hàng Halmaek đã phát triển tới hơn 1000 cửa hàng trên toàn cầu, cửa hàng đầu tiên tại 138 Lê Lai, TP. Hồ Chí Minh, Việt Nam là cơ sở số 1056.',
      storeHighlight: 'Đây là cửa hàng thứ 1056 trên toàn cầu và là cửa hàng đầu tiên tại Việt Nam.',
      menuCardEyebrow: 'MENU HALMAEK',
      menuCardTitle: 'MUST\nHAVE\nMUST\nTRY',
      menuCardDesc: 'Gọi vài món để cả bàn cùng chia sẻ, thêm một ly bia tuyết.',
      menuCardBtn: 'Xem thực đơn',
    },
    signature: {
      headingTop: 'TUYỆT TÁC BIA TUYẾT',
      headingBottomWhite: 'KHÁC BIỆT TỪ',
      headingBottomRed: 'TỪNG GIỌT BIA',
      eyebrow: 'ORIGINAL ICE BEER',
      title: 'BIA TUYẾT,\nĐỘC BẢN',
      description:
        'Sở hữu nhiều bằng sáng chế liên quan đến bia tươi, Bia tươi được ủ trong 48 giờ, với nhiệt độ bia đạt -2°C với một lớp tinh thể đá mỏng hiện lên trên mặt bia. Cảm giác tươi mát mãnh liệt hòa quyện cùng đồ ấm nóng không thể tuyệt vời hơn.',
      cta: 'Khám phá bia tuyết',
      badgeTitle: 'BIA TUYẾT\n-2°C',
      badgeSub: 'Ủ LẠNH 48 GIỜ • LY ƯỚP LẠNH',
      watchVideo: 'Xem Video Bia Tuyết',
      bestMenuTitle: 'BEST MENU CÙNG BIA TUYẾT',
    },
    experience: {
      eyebrow: 'BIA TUYẾT, MÓN NHẮM VÀ BẠN BÈ',
      headingDark: 'TRẢI NGHIỆM',
      headingWhite: 'HALMAEK',
      videoPlaceholder: 'Video đang cập nhật',
    },
    testimonials: {
      eyebrow: 'HALMAEK',
      headingStart: 'KHÁCH HÀNG CỦA',
      headingRed: 'HALMAEK',
      headingEnd: 'NÓI GÌ?',
      ratingCaption: 'Dịch vụ 5 sao',
      description:
        'Chia sẻ cảm nhận của bạn về món ăn, không gian và những khoảnh khắc tại Halmaek Bia Bà Ngoại.',
      authorName: 'Thực khách tại Halmaek',
      authorRole: 'Khách hàng',
      quotes: [
        '"Bia dừa tươi rất ngon, chapaguri cũng vậy. Quán sạch sẽ, lần sau mình sẽ quay lại."',
        '"Đồ ăn đậm vị, không khí vui và phục vụ thân thiện. Rất hợp để tụ tập cùng bạn bè."',
      ],
      igBioLine1: 'YEOKJEON GRANDMA BEER VIETNAM',
      igBioLine2: 'Korea’s First Original Ice Beer -2°C',
      igPostsLabel: 'bài viết',
      igFollowersLabel: 'người theo dõi',
      igFollowingLabel: 'đang theo dõi',
      igFollowBtn: 'Theo dõi',
      igMessageBtn: 'Nhắn tin',
      igContactBtn: 'Liên hệ',
    },
    cta: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heading: 'HẸN NHAU TẠI BIA BÀ NGOẠI!',
      description:
        'Món ngon Hàn Quốc, không gian ấm cúng và những câu chuyện cùng bạn bè.',
      menuBtn: 'MENU',
      bookBtn: 'ĐẶT BÀN',
    },
    news: {
      eyebrow: 'HALMAEK NEWS',
      headingWhite: 'TIN TỨC &',
      headingRed: 'CÂU CHUYỆN',
      subtitle:
        'Cùng khám phá những câu chuyện về thương hiệu, món ăn và văn hóa ẩm thực Hàn Quốc.',
      readMore: 'Đọc câu chuyện',
      closeModal: 'Đóng bài viết',
    },
    achievements: {
      headingWhite: 'THÀNH TỰU',
      headingRed: 'THƯƠNG HIỆU',
      description:
        'Yeokjeon Halmaek – Bia Bà Ngoại. Thương hiệu quán bia Hàn Quốc khởi nguồn từ Iksan năm 1982.',
      stat1Value: '1000+',
      stat1Label: 'CƠ SỞ TRÊN TOÀN CẦU',
      stat2Value: '1056',
      stat2Label: 'CƠ SỞ SỐ 1056',
      stat2Sub: '138 Lê Lai, Tp. HCM Vietnam',
    },
    newsletter: {
      headingWhite: 'CHÚNG TÔI',
      headingRed: 'LẮNG NGHE BẠN',
      subtitle: 'Hãy để lại email của bạn, để được cập nhật các chương trình ưu đãi hấp dẫn từ Halmaek!',
      placeholder: 'Email của bạn',
      submit: 'Gửi',
      success: 'Đã đăng ký nhận tin ưu đãi từ Halmaek Bia Bà Ngoại!',
      invalid: 'Vui lòng nhập địa chỉ email hợp lệ.',
    },
    footer: {
      tagline:
        'Một chút vị Hàn, một trời tình nhà ngoại. Nơi bia luôn lạnh, món luôn ngon và những cuộc vui luôn đáng nhớ.',
      watermark: 'SINCE 1982',
      aboutTitle: 'Về chúng tôi',
      aboutLinks: {
        story: 'Câu chuyện Halmaek',
        iceBeer: 'Bia tuyết Halmaek',
        experience: 'Không gian & trải nghiệm',
        news: 'Tin tức & câu chuyện',
      },
      servicesTitle: 'Dịch vụ',
      serviceLinks: {
        menu: 'Thực đơn',
        booking: 'Đặt bàn',
        notices: 'Thông báo chính thức',
      },
      contactTitle: 'YEOKJEON GRANDMA BEER VIETNAM',
      hotlineLabel: 'Hotline Booking',
      emailLabel: 'Email',
      addressLabel: 'Địa chỉ',
      addressValue: '138 Lê Lai, Bến Thành, TP. Hồ Chí Minh',
      viewMap: 'Xem bản đồ Google Maps',
      copyright:
        'Copyright © CÔNG TY TNHH WORLD MOTION INTERNATIONAL VIETNAM. Designed by Nasani',
    },
    floating: {
      hotlineLabel: 'Hotline Booking 0985 898 965',
      bookingLabel: 'Đặt bàn',
      topLabel: 'TOP',
    },
    popup: {
      eyebrow: 'TRẢI NGHIỆM ĐỘC QUYỀN · -2°C',
      title: 'BIA TUYẾT HALMAEK ĐÃ CÓ MẶT TẠI SÀI GÒN',
      subtitle:
        'Ủ lạnh 48 giờ dưới 0°C, rót vào ly ướp đông tạo lớp tuyết mỏng tan chảy ngay đầu lưỡi. Đặt bàn ngay hôm nay tại 138 Lê Lai, Quận 1.',
      cta: 'Đặt bàn thưởng thức',
      dismissToday: 'Đóng hôm nay',
      close: 'Đóng',
    },
    bookingModal: {
      title: 'ĐẶT BÀN HALMAEK',
      subtitle: 'YEOKJEON GRANDMA BEER VIETNAM · 138 Lê Lai, Bến Thành, TP. Hồ Chí Minh',
      nameLabel: 'Họ và tên',
      namePlaceholder: 'Nhập tên của bạn',
      phoneLabel: 'Số điện thoại',
      phonePlaceholder: '09xx xxx xxx',
      dateLabel: 'Ngày đến',
      timeLabel: 'Giờ đến',
      guestsLabel: 'Số khách',
      notesLabel: 'Ghi chú (tuỳ chọn)',
      notesPlaceholder: 'Ví dụ: Bàn gần sân khấu, sinh nhật, món cần chuẩn bị trước...',
      branchLabel: 'Chi nhánh',
      submit: 'Xác nhận đặt bàn',
      successTitle: 'Đặt bàn thành công!',
      successDesc:
        'Đội ngũ Halmaek Bia Bà Ngoại đã ghi nhận lịch hẹn của bạn và sẽ liên hệ xác nhận qua số điện thoại trong ít phút.',
      done: 'Hoàn tất',
      errorRequired: 'Vui lòng điền đầy đủ họ tên và số điện thoại hợp lệ.',
    },
    videoModal: {
      title: 'QUY TRÌNH RÓT BIA TUYẾT -2°C',
      subtitle: 'Công nghệ ủ lạnh độc quyền từ Iksan, Hàn Quốc (1982)',
      step1: '01. Ủ lạnh thùng bia liên tục 48 giờ ở nhiệt độ -2°C',
      step2: '02. Ly thủy tinh dày được cấp đông sâu trước khi phục vụ',
      step3: '03. Khi chạm thành ly, bọt bia kết tinh thành lớp tuyết mịn mát lạnh',
      close: 'Đóng',
    },
    menuPage: {
      titleTop: 'HALMAEK, MÓN NGON',
      titleBottom: 'CHO',
      titleHighlight: 'TIỆC BIA',
      bestEyebrow: 'TUYỂN CHỌN ĐẶC BIỆT',
      bestTitle: 'MUST TRY MUST HAVE',
      bestDesc:
        'Những món được yêu thích nhất, được tuyển chọn từ thực đơn hàng tháng của Halmaek.',
      pairingTitle1: 'BIA TUYẾT ĐỈNH CAO,',
      pairingTitle2: 'MÓN NGON SIÊU CẤP',
      pairingDesc:
        'Mang bản sắc nhậu chuẩn Hàn vào từng món ăn với hương vị đặc trưng riêng, dư vị khó cưỡng, không gian trải nghiệm đặc biệt kết nối mọi người gần nhau hơn.',
      menuEyebrow: 'THỰC ĐƠN ĐA DẠNG',
      menuHeadingWhite: 'THỰC ĐƠN',
      menuHeadingRed: 'HALMAEK',
      categories: {
        all: 'Tất cả',
        main: 'Món chính',
        side: 'Món ăn kèm',
        dry: 'Đồ nhắm khô & snack',
        dessert: 'Tráng miệng',
        rice: 'Cơm & món phụ',
        drinks: 'Bia Tuyết & Đồ uống',
      },
      dishOrderBtn: 'Đặt bàn thưởng thức món này',
      dishCloseBtn: 'Đóng',
      priceNote: 'Giá tham khảo tại quán (chưa bao gồm VAT)',
    },
    aboutPage: {
      eyebrow: 'DI SẢN TỪ NĂM 1982 · IKSAN, HÀN QUỐC',
      headingWhite: 'CÂU CHUYỆN',
      headingRed: '',
      lead: 'Bắt đầu từ một gian bếp nhỏ ấm áp ngay trước ga tàu Iksan suốt hơn 40 năm qua, Yeokjeon Halmaek mang tinh thần mến khách như nhà bà ngoại — nơi mỗi món nhắm đều đầy đặn để cả bàn cùng chia sẻ và mỗi ly bia đều lạnh buốt -2°C.',
      stats: {
        foundedYear: '1982',
        foundedLabel: 'Khởi nguồn tại ga Iksan',
        historyYears: '40+',
        historyLabel: 'Năm gìn giữ hương vị',
        storesCount: '1,000+',
        storesLabel: 'Cửa hàng tại Hàn Quốc & Quốc tế',
        beerTemp: '-2°C',
        beerTempLabel: 'Bia Tuyết ủ lạnh 48 giờ',
      },
      philosophyTitle: 'KHÔNG KHÍ NHÀ BÀ NGOẠI & BÀN TIỆC CHIA SẺ',
      philosophyDesc:
        'Trong văn hóa Hàn Quốc, "Halmaek" gợi nhắc đến sự gần gũi, hào phóng của bà ngoại — luôn dọn lên những đĩa đồ ăn nóng hổi, thơm nức để con cháu quây quần. Tại Việt Nam, Halmaek Bia Bà Ngoại giữ nguyên quy trình ủ bia tuyết -2°C chuẩn mực kết hợp cùng thực đơn 60% món Hàn và 40% hương vị Việt thân thuộc.',
      timelineTitle: 'HÀNH TRÌNH 40 NĂM TỪ GA IKSAN ĐẾN\nSÀI GÒN',
      milestones: [
        {
          year: '1982',
          title: 'Gian bếp trước ga Iksan',
          desc: 'Quán bia nhỏ đầu tiên mở cửa đối diện nhà ga Iksan, trở thành điểm hẹn quen thuộc của những chuyến tàu đêm với món nhắm nóng hổi và bia tươi mát lạnh.',
        },
        {
          year: '2016',
          title: 'Phát minh công nghệ Bia Tuyết -2°C',
          desc: 'Đăng ký sở hữu trí tuệ quy trình ủ lạnh 48 giờ và ly cấp đông chuyên biệt, tạo nên biểu tượng "Sal-eoreum Maekju" (Bia Tuyết) trứ danh khắp Hàn Quốc.',
        },
        {
          year: '2020',
          title: 'Vượt mốc 1.000 cửa hàng & Giải thưởng Quốc gia',
          desc: 'Liên tiếp đạt danh hiệu Thương hiệu Nhượng quyền xuất sắc Hàn Quốc (2019–2026) và mở rộng hơn 1.000 chi nhánh.',
        },
        {
          year: '2024',
          title: 'Vươn tầm Đông Nam Á',
          desc: 'Khai trương thành công 4 cửa hàng tại Indonesia và mang trải nghiệm Korean Beer Pub chính thống đến TP. Hồ Chí Minh, Việt Nam.',
        },
        {
          year: '2026',
          title: 'Cửa hàng thứ 1056 toàn cầu & đầu tiên tại Việt Nam',
          desc: 'Lần đầu tiên có mặt tại Việt Nam, tiệm bia thứ 1056 toàn cầu.',
        },
      ],
      patentEyebrow: 'BIA TUYẾT – KHÁC BIỆT TỪ TỪNG GIỌT',
      patentHeading: 'BIA TUYẾT -2°C, BÙNG NỔ CẢM XÚC',
      patentSub: 'NHỜ CÔNG NGHỆ Ủ LẠNH BIA ĐỘC QUYỀN',
      patentDesc:
        'Khoảnh khắc ngụm đầu tiên chạm môi, lớp bọt tuyết mát lạnh ở -2°C giữ trọn vị lúa mạch tươi ngon đến giọt cuối cùng, làm bừng sáng mọi cuộc vui bên bàn nhậu Hàn Quốc.',
      iceFeature1Title: 'Đảm bảo\nchất lượng.',
      iceFeature1Desc: 'Chăm chút xuyên suốt từ bảo quản đến khi rót vào ly.',
      iceFeature2Title: 'Công nghệ\nđộc quyền.',
      iceFeature2Desc: 'Phương pháp bia lạnh có bằng sáng chế tại Hàn Quốc.',
      iceLeftTitle: 'Nhiệt độ ngon nhất\nBia tươi ủ lạnh',
      iceCaption: 'Bia tươi được ủ lạnh ở nhiệt độ dưới 0°C trong 48 giờ.',
      icePatentTitle: 'Thương hiệu bia ủ lạnh\nduy nhất tại Hàn Quốc\nsở hữu bằng sáng chế',
      iceIcons: [
        { label: 'Nhiệt độ', value: '-2°C', sub: 'Ủ lạnh' },
        { label: 'Thời gian', value: '48H', sub: 'Ủ liên tục 48 giờ' },
        { label: 'Ly thủy tinh', value: 'Cấp đông', sub: 'Ly lạnh buốt, giữ bọt tuyết' },
      ],
      faq: {
        title1: 'CÂU HỎI',
        title2: 'THƯỜNG GẶP',
        answerLabel: 'HALMAEK TRẢ LỜI',
        items: [
          { q: 'Có cần kinh nghiệm kinh doanh nhà hàng hoặc nhượng quyền không?', a: 'Halmaek ưu tiên đối tác có kinh nghiệm vận hành trong ngành ẩm thực và đồ uống.' },
          { q: 'Mức vốn tối thiểu cần chuẩn bị là bao nhiêu?', a: 'Vui lòng liên hệ hotline 0985 898 965 / 0969 559 951 hoặc email admin@yeokjeonvn.com để Halmaek tư vấn chi tiết.' },
          { q: 'Thường có những khoản phí nào?', a: 'Vui lòng liên hệ hotline 0985 898 965 / 0969 559 951 hoặc email admin@yeokjeonvn.com để Halmaek tư vấn chi tiết.' },
          { q: 'Có những phương án thi công và setup quán nào?', a: 'Vui lòng liên hệ hotline 0985 898 965 / 0969 559 951 hoặc email admin@yeokjeonvn.com để Halmaek tư vấn chi tiết.' },
          { q: 'Halmaek hỗ trợ gì cho đối tác nhượng quyền?', a: 'Vui lòng liên hệ hotline 0985 898 965 / 0969 559 951 hoặc email admin@yeokjeonvn.com để Halmaek tư vấn chi tiết.' },
        ],
      },
    },
    bookingPage: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heroTitle: 'ĐẶT BÀN',
      heroSubtitle: 'Chọn tầng, chọn bàn bạn thích và để Halmaek giữ chỗ cho bạn.',
      floorLabel: 'Tầng',
      tablesCountUnit: 'bàn',
      seatsUnit: 'chỗ',
      form: {
        floorLabel: 'Tầng',
        nameLabel: 'Họ tên',
        namePlaceholder: 'Nhập họ tên của bạn',
        phoneLabel: 'Số điện thoại',
        phonePlaceholder: 'VD: 0985 898 965',
        emailLabel: 'Email',
        emailPlaceholder: 'ten@email.com',
        guestsLabel: 'Số người đi',
        dateTimeLabel: 'Thời gian đến',
        preferenceLabel: 'Vị trí muốn',
        preferenceHint: 'Chọn bàn trực tiếp trên sơ đồ bên trái',
        prefNone: 'Không yêu cầu',
        prefNearBar: 'Gần quầy bia',
        prefOutdoor: 'Không gian ngoài trời',
        tableNumbersLabel: 'Số bàn',
        tableNumbersPlaceholder: 'VD: 6, 7',
        notesLabel: 'Ghi chú',
        notesPlaceholder: 'Sinh nhật, ghế trẻ em, yêu cầu đặc biệt...',
        submitBtn: 'Gửi đặt bàn',
        submittingBtn: 'Đang gửi...',
        resetBtn: 'Nhập lại',
      },
      map: {
        legendAvailable: 'Còn trống',
        legendSelected: 'Bạn đã chọn',
        legendBooked: 'Đã đặt',
        legendTooSmall: 'Ít chỗ',
        suggestBtn: 'Gợi ý bàn phù hợp',
        mobileContinue: 'Tiếp tục',
        bookedTooltip: 'Đã có người đặt',
        tooSmallTooltip: 'Bàn này ít chỗ hơn số người bạn nhập',
        capacityWarning: 'Tổng chỗ ngồi ({seats}) chưa đủ cho {guests} người, hãy chọn thêm bàn',
      },
      errors: {
        nameInvalid: 'Vui lòng nhập họ tên tối thiểu 2 ký tự.',
        phoneInvalid: 'Số điện thoại chưa đúng',
        emailRequired: 'Vui lòng nhập địa chỉ email.',
        emailInvalid: 'Địa chỉ email chưa đúng định dạng.',
        timePast: 'Thời gian đến không thể ở trong quá khứ.',
        timeNotice: 'Vui lòng đặt trước ít nhất 3 tiếng. Cần gấp, hãy gọi hotline 0985 898 965.',
        timeHours: 'Giờ mở cửa của Halmaek là {open} – {close}.',
        maxTables: 'Mỗi lượt chỉ chọn tối đa {max} bàn.',
        tableInvalid: 'Bàn số {nums} không có trên tầng đang chọn.',
        tableBooked: 'Bàn số {nums} đã có người đặt trong khung giờ này.',
        deselectedNotice: 'Bàn {nums} vừa được đặt ở khung giờ này nên đã bỏ chọn.',
        noSuggestion: 'Chưa có bàn trống phù hợp trên tầng này.',
      },
      success: {
        title: 'Đặt bàn thành công!',
        codeLabel: 'Mã đặt bàn',
        hotlineNote: 'Cần gấp? Gọi hotline 0985 898 965 / 0969 559 951',
        bookAnotherBtn: 'Đặt thêm',
        homeBtn: 'Về trang chủ',
        addCalendarBtn: 'Thêm vào lịch',
      },
      disabledNotice: {
        title: 'Đặt bàn trực tuyến đang tạm ngưng',
        desc: 'Vui lòng gọi hotline 0985 898 965 / 0969 559 951 để được giữ bàn trực tiếp.',
      },
      process: {
        eyebrow: 'HALMAEK · 4 BƯỚC ĐƠN GIẢN',
        title: 'QUY TRÌNH ĐẶT BÀN',
        subtitle: 'Chỉ 4 bước đơn giản để giữ chỗ tại Halmaek.',
        steps: [
          {
            title: 'Đặt bàn',
            desc: 'Chọn tầng, chọn bàn trên sơ đồ và điền thông tin. Hệ thống gửi email xác nhận đặt bàn thành công kèm mã đặt bàn (mã code) của bạn.',
          },
          {
            title: 'Xác nhận thông tin',
            desc: 'Halmaek liên hệ xác nhận lại thông tin đặt bàn trước giờ đến 3 tiếng để sắp xếp và setup vị trí bàn cho bạn.',
          },
          {
            title: 'Đến quán',
            desc: 'Đưa mã đặt bàn cho nhân viên để được xác nhận và dẫn đến đúng bàn đã đặt.',
          },
          {
            title: 'Thưởng thức & thanh toán',
            desc: 'Gọi món, thưởng thức Bia Tuyết cùng những món nhắm đậm vị Hàn. Thanh toán tại quầy hoặc tại bàn khi kết thúc bữa.',
          },
        ],
        note: 'Bàn được giữ trong 15 phút kể từ giờ hẹn. Nếu đến trễ, vui lòng báo hotline để Halmaek giữ bàn giúp bạn.',
      },
      cancellation: {
        eyebrow: 'CHÍNH SÁCH HỖ TRỢ',
        title: 'QUY TRÌNH HỦY / ĐỔI ĐẶT BÀN',
        subtitle: 'Kế hoạch thay đổi? Hãy báo sớm để Halmaek sắp xếp lại bàn cho bạn và các khách khác.',
        items: [
          {
            title: 'Hủy / đổi miễn phí trước 3 tiếng',
            desc: 'Hủy hoặc đổi trước giờ đến ít nhất 3 tiếng: miễn phí. Bạn có thể đổi giờ, đổi bàn hoặc đổi số người.',
          },
          {
            title: 'Cách thức hủy / đổi',
            desc: 'Cách hủy / đổi: gọi hotline 0985 898 965 / 0969 559 951, hoặc gửi email tới admin@yeokjeonvn.com kèm mã đặt bàn và số điện thoại đã đăng ký.',
          },
          {
            title: 'Xác nhận hủy / đổi',
            desc: 'Halmaek xác nhận việc hủy / đổi qua email hoặc điện thoại. Mã đặt bàn đã hủy sẽ không còn hiệu lực.',
          },
          {
            title: 'Quá giờ hẹn 15 phút',
            desc: 'Không đến và không báo: bàn được giữ 15 phút kể từ giờ hẹn, sau đó đơn đặt bàn sẽ tự động hủy để nhường bàn cho khách khác.',
          },
          {
            title: 'Nhóm đông & dịp đặc biệt',
            desc: 'Nhóm đông từ 10 người hoặc dịp đặc biệt (sinh nhật, tiệc công ty): vui lòng liên hệ trực tiếp hotline để được tư vấn bố trí bàn.',
          },
        ],
        contactTitle: 'Cần đổi hoặc hủy đặt bàn?',
        contactDesc: 'Đội ngũ Halmaek luôn sẵn sàng hỗ trợ điều chỉnh giờ đến, đổi bàn hoặc hủy đơn nhanh chóng.',
        callHotlineBtn: 'Gọi hotline',
        emailCancelBtn: 'Gửi email hủy',
        lookupLink: 'Tra cứu / hủy đơn bằng mã đặt bàn',
      },
      lookupModal: {
        title: 'TRA CỨU / HỦY ĐẶT BÀN',
        subtitle: 'Nhập đúng mã đặt bàn và số điện thoại đã đăng ký để xem chi tiết hoặc hủy đơn.',
        codeLabel: 'Mã đặt bàn',
        codePlaceholder: 'VD: HM-261210-ABCD',
        phoneLabel: 'Số điện thoại',
        phonePlaceholder: 'VD: 0985898965',
        searchBtn: 'Tra cứu đơn',
        searchingBtn: 'Đang tra cứu...',
        notFoundError: 'Không tìm thấy đơn đặt bàn khớp với mã và số điện thoại đã nhập.',
        rateLimitedError: 'Bạn tra cứu quá nhiều lần. Vui lòng thử lại sau ít phút.',
        cancelBtn: 'Hủy đặt bàn',
        confirmTitle: 'Xác nhận hủy đơn đặt bàn này?',
        confirmDesc: 'Sau khi hủy, mã đặt bàn sẽ không còn hiệu lực và bàn sẽ được mở lại cho khách khác.',
        confirmCancelBtn: 'Xác nhận hủy ngay',
        keepBookingBtn: 'Giữ lại bàn',
        tooLateMsg: 'Đã sát giờ hẹn (trong vòng 3 tiếng). Vui lòng gọi hotline 0985 898 965 để được hỗ trợ.',
        cancelledBadge: 'Đơn đặt bàn này đã bị hủy.',
        cancelSuccessMsg: 'Đã hủy đơn đặt bàn thành công. Email xác nhận hủy đã được gửi.',
      },
    },
  },
  EN: {
    nav: {
      brand: 'BRAND',
      menu: 'MENU',
      media: 'REVIEW',
      blog: 'BLOG',
      bookNow: 'Book a table',
    },
    hero: {
      eyebrow: 'KOREAN BEER PUB - 한국 맥주 주점',
      titleTop: 'HALMAEK',
      titleBottom: 'GRANDMA BEER',
      description:
        'Authentic Korean flavors, approachable comfort dishes, and a lively gathering space made for unforgettable nights.',
      cta: 'Explore menu',
    },
    marquee: [
      'ICE-COLD PERFECTION',
      'AUTHENTIC KOREAN ANJU',
      'MEET AT HALMAEK',
      '오늘도, 할맥!',
    ],
    story: {
      eyebrow: 'FROM IKSAN, KOREA · 1982',
      headingWhite: 'THE BRAND STORY OF',
      headingRed: 'YEOKJEON HALMAEK',
      description:
        'From a small kitchen right in front of Iksan Station in South Korea, it has thrived for over 40 years. Today, the Halmaek chain has grown to more than 1,000 stores worldwide, and our first store in Vietnam at 138 Le Lai, Ho Chi Minh City is store No. 1056.',
      storeHighlight: 'This is the 1,056th store worldwide and the very first one in Vietnam.',
      menuCardEyebrow: 'HALMAEK MENU',
      menuCardTitle: 'MUST\nHAVE\nMUST\nTRY',
      menuCardDesc: 'Order a few plates to share with the table, paired with an icy mug of slush beer.',
      menuCardBtn: 'View menu',
    },
    signature: {
      headingTop: 'SIGNATURE ICE BEER',
      headingBottomWhite: 'CRAFTED IN',
      headingBottomRed: 'EVERY SINGLE DROP',
      eyebrow: 'ORIGINAL ICE BEER',
      title: 'ICE BEER,\nONE OF A KIND',
      description:
        'Holding multiple patents related to draft beer, our beer is aged for 48 hours and served at -2°C, with a thin layer of ice crystals forming on top. The intense freshness paired with hot, hearty dishes is simply unbeatable.',
      cta: 'Discover Ice Beer',
      badgeTitle: 'ICE BEER\n-2°C',
      badgeSub: '48H COLD AGED • FROSTED GLASS',
      watchVideo: 'Watch Ice Beer Video',
      bestMenuTitle: 'BEST PAIRINGS WITH ICE BEER',
    },
    experience: {
      eyebrow: 'ICE BEER, ANJU & GOOD COMPANY',
      headingDark: 'EXPERIENCE',
      headingWhite: 'HALMAEK',
      videoPlaceholder: 'Video coming soon',
    },
    testimonials: {
      eyebrow: 'HALMAEK',
      headingStart: 'WHAT OUR',
      headingRed: 'GUESTS',
      headingEnd: 'SAY?',
      ratingCaption: '5-star service',
      description:
        'Share your thoughts on our dishes, pub atmosphere, and memorable evenings at Halmaek Bia Bà Ngoại.',
      authorName: 'Guest at Halmaek',
      authorRole: 'Customer',
      quotes: [
        '"The fresh coconut beer is amazing, and the chapaguri hits the spot. Super clean venue—definitely coming back."',
        '"Bold flavors, lively atmosphere, and warm service. The ideal hangout spot with friends."',
      ],
      igBioLine1: 'YEOKJEON GRANDMA BEER VIETNAM',
      igBioLine2: 'Korea’s First Original Ice Beer -2°C',
      igPostsLabel: 'posts',
      igFollowersLabel: 'followers',
      igFollowingLabel: 'following',
      igFollowBtn: 'Follow',
      igMessageBtn: 'Message',
      igContactBtn: 'Contact',
    },
    cta: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heading: 'MEET US AT GRANDMA BEER!',
      description:
        'Savory Korean dishes, cozy pub warmth, and endless stories shared with friends.',
      menuBtn: 'MENU',
      bookBtn: 'BOOK TABLE',
    },
    news: {
      eyebrow: 'HALMAEK NEWS',
      headingWhite: 'NEWS &',
      headingRed: 'STORIES',
      subtitle:
        'Explore stories behind our 40-year heritage, culinary craft, and Korean pub culture.',
      readMore: 'Read story',
      closeModal: 'Close story',
    },
    achievements: {
      headingWhite: 'BRAND',
      headingRed: 'ACHIEVEMENTS',
      description:
        'Yeokjeon Halmaek – Grandma Beer. The iconic Korean beer pub born in Iksan in 1982.',
      stat1Value: '1000+',
      stat1Label: 'STORES WORLDWIDE',
      stat2Value: '1056',
      stat2Label: 'STORE NO. 1056',
      stat2Sub: '138 Le Lai, Ho Chi Minh City, Vietnam',
    },
    newsletter: {
      headingWhite: 'WE ARE',
      headingRed: 'LISTENING',
      subtitle: 'Leave your email to get the latest special offers from Halmaek!',
      placeholder: 'Your email address',
      submit: 'Send',
      success: 'Thank you for subscribing to Halmaek Bia Bà Ngoại updates!',
      invalid: 'Please enter a valid email address.',
    },
    footer: {
      tagline:
        'A touch of Korean soul, a table full of grandma’s warmth. Where the beer stays icy, the food stays bold, and every night feels unforgettable.',
      watermark: 'SINCE 1982',
      aboutTitle: 'About Us',
      aboutLinks: {
        story: 'Halmaek Story',
        iceBeer: 'Halmaek Ice Beer',
        experience: 'Space & Experience',
        news: 'News & Stories',
      },
      servicesTitle: 'Services',
      serviceLinks: {
        menu: 'Full Menu',
        booking: 'Reservations',
        notices: 'Official Notices',
      },
      contactTitle: 'YEOKJEON GRANDMA BEER VIETNAM',
      hotlineLabel: 'Booking Hotline',
      emailLabel: 'Email',
      addressLabel: 'Address',
      addressValue: '138 Le Lai, Ben Thanh, Ho Chi Minh City',
      viewMap: 'Open in Google Maps',
      copyright:
        'Copyright © WORLD MOTION INTERNATIONAL VIETNAM CO., LTD. Designed by Nasani',
    },
    floating: {
      hotlineLabel: 'Hotline Booking 0985 898 965',
      bookingLabel: 'Book Table',
      topLabel: 'TOP',
    },
    popup: {
      eyebrow: 'SIGNATURE EXPERIENCE · -2°C',
      title: 'HALMAEK ICE BEER HAS ARRIVED IN SAIGON',
      subtitle:
        'Cold-aged for 48 hours below 0°C and poured into flash-frosted mugs. Reserve your table today at 138 Le Lai, District 1.',
      cta: 'Reserve a table',
      dismissToday: 'Hide for today',
      close: 'Close',
    },
    bookingModal: {
      title: 'RESERVE A TABLE',
      subtitle: 'YEOKJEON GRANDMA BEER VIETNAM · 138 Le Lai, Ben Thanh, HCMC',
      nameLabel: 'Full name',
      namePlaceholder: 'Enter your name',
      phoneLabel: 'Phone number',
      phonePlaceholder: '09xx xxx xxx',
      dateLabel: 'Date',
      timeLabel: 'Time',
      guestsLabel: 'Party size',
      notesLabel: 'Special requests (optional)',
      notesPlaceholder: 'E.g. Group booth, birthday celebration...',
      branchLabel: 'Location',
      submit: 'Confirm reservation',
      successTitle: 'Reservation received!',
      successDesc:
        'Our Halmaek team has logged your booking and will call shortly to confirm your table.',
      done: 'Done',
      errorRequired: 'Please provide your name and a valid phone number.',
    },
    videoModal: {
      title: 'THE -2°C ICE BEER POURING RITUAL',
      subtitle: 'Patented cold-aging craft from Iksan, Korea (1982)',
      step1: '01. Kegs are cold-aged for 48 consecutive hours at -2°C',
      step2: '02. Heavy crystal mugs are deep-frosted prior to service',
      step3: '03. Pouring creates an instant snow-crystal foam crown',
      close: 'Close',
    },
    menuPage: {
      titleTop: 'HALMAEK, GREAT FOOD',
      titleBottom: 'FOR',
      titleHighlight: 'BEER PARTIES',
      bestEyebrow: 'CHEF’S SELECTION',
      bestTitle: 'MUST TRY MUST HAVE',
      bestDesc:
        'Our highest-rated crowd favorites curated from Halmaek’s monthly pub menu.',
      pairingTitle1: 'PREMIUM ICE BEER,',
      pairingTitle2: 'SUPER DELICIOUS DISHES',
      pairingDesc:
        'Bringing authentic Korean drinking culture into every dish, with distinctive flavors, an irresistible aftertaste and a special space that brings people closer together.',
      menuEyebrow: 'FULL SELECTION',
      menuHeadingWhite: 'HALMAEK',
      menuHeadingRed: 'MENU',
      categories: {
        all: 'All',
        main: 'Main Dishes',
        side: 'Side Dishes',
        dry: 'Dry Snacks',
        dessert: 'Desserts',
        rice: 'Rice & Extras',
        drinks: 'Ice Beer & Drinks',
      },
      dishOrderBtn: 'Book table for this dish',
      dishCloseBtn: 'Close',
      priceNote: 'Reference pub price (excl. VAT)',
    },
    aboutPage: {
      eyebrow: 'HERITAGE SINCE 1982 · IKSAN, KOREA',
      headingWhite: 'THE STORY',
      headingRed: '',
      lead: 'Born in a warm humble kitchen right outside Iksan Train Station over 40 years ago, Yeokjeon Halmaek embodies grandma’s generous table—abundant shared plates paired with signature -2°C Ice Beer.',
      stats: {
        foundedYear: '1982',
        foundedLabel: 'Founded at Iksan Station',
        historyYears: '40+',
        historyLabel: 'Years of culinary heritage',
        storesCount: '1,000+',
        storesLabel: 'Locations in Korea & Abroad',
        beerTemp: '-2°C',
        beerTempLabel: '48-hour Cold-Aged Ice Beer',
      },
      philosophyTitle: 'GRANDMA’S WARMTH & SHARED TABLES',
      philosophyDesc:
        'Just like visiting grandma’s home where generous comforting dishes never stop arriving, Halmaek Vietnam unites Korea’s patented -2°C slush beer ritual with a balanced menu of 60% Korean classics and 40% local Vietnamese favorites.',
      timelineTitle: 'A 40-YEAR JOURNEY FROM IKSAN STATION\nTO SAIGON',
      milestones: [
        {
          year: '1982',
          title: 'The Kitchen in Front of Iksan Station',
          desc: 'Our first pub opened across from Iksan Station, welcoming late-night travelers with comforting skewers, stews, and chilled beer.',
        },
        {
          year: '2016',
          title: 'The -2°C Ice Beer Patent',
          desc: 'Introduced proprietary 48-hour sub-zero aging and deep-frosted glass service, sparking Korea’s nationwide Ice Beer craze.',
        },
        {
          year: '2020',
          title: '1,000+ Stores & National Awards',
          desc: 'Honored consecutively (2019–2026) as a top Korean franchise brand while expanding past 1,000 outlets.',
        },
        {
          year: '2024',
          title: 'Expanding Across Southeast Asia',
          desc: 'Launched 4 thriving locations in Indonesia and arrived in Ho Chi Minh City, Vietnam.',
        },
        {
          year: '2026',
          title: '1,056th Global Store & First in Vietnam',
          desc: 'Arrives in Vietnam for the first time: the 1,056th Yeokjeon store worldwide.',
        },
      ],
      patentEyebrow: 'ICE BEER – DIFFERENCE IN EVERY DROP',
      patentHeading: 'ICE BEER -2°C, BURSTING WITH EMOTION',
      patentSub: 'THANKS TO OUR EXCLUSIVE COLD-AGING TECHNOLOGY',
      patentDesc:
        'From the very first sip, our -2°C slush foam locks in crisp malt freshness down to the final drop, elevating every toast.',
      iceFeature1Title: 'Guaranteed\nquality.',
      iceFeature1Desc: 'Careful attention from storage all the way to the pour.',
      iceFeature2Title: 'Exclusive\ntechnology.',
      iceFeature2Desc: 'A patented cold-beer method developed in Korea.',
      iceLeftTitle: 'The ideal temperature\nCold-aged draft beer',
      iceCaption: 'Draft beer aged for 48 hours at sub-zero temperature.',
      icePatentTitle: 'The only cold-aged beer brand\nin Korea holding a patent',
      iceIcons: [
        { label: 'Temperature', value: '-2°C', sub: 'Cold-aged' },
        { label: 'Time', value: '48H', sub: '48 hours of continuous aging' },
        { label: 'Glass', value: 'Frozen', sub: 'Ice-cold glass keeps the snow foam' },
      ],
      faq: {
        title1: 'FREQUENTLY',
        title2: 'ASKED QUESTIONS',
        answerLabel: 'HALMAEK REPLIES',
        items: [
          { q: 'Do I need restaurant or franchise experience?', a: 'Halmaek prefers partners with operating experience in the food and beverage industry.' },
          { q: 'What is the minimum capital I need to prepare?', a: 'Please contact our hotline 0985 898 965 / 0969 559 951 or email admin@yeokjeonvn.com for detailed advice.' },
          { q: 'What fees are usually involved?', a: 'Please contact our hotline 0985 898 965 / 0969 559 951 or email admin@yeokjeonvn.com for detailed advice.' },
          { q: 'What construction and store set-up options are available?', a: 'Please contact our hotline 0985 898 965 / 0969 559 951 or email admin@yeokjeonvn.com for detailed advice.' },
          { q: 'What support does Halmaek offer franchise partners?', a: 'Please contact our hotline 0985 898 965 / 0969 559 951 or email admin@yeokjeonvn.com for detailed advice.' },
        ],
      },
    },
    bookingPage: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heroTitle: 'BOOK A TABLE',
      heroSubtitle: 'Choose a floor, pick the tables you prefer, and let Halmaek hold your spot.',
      floorLabel: 'Floor',
      tablesCountUnit: 'tables',
      seatsUnit: 'seats',
      form: {
        floorLabel: 'Floor',
        nameLabel: 'Full name',
        namePlaceholder: 'Your full name',
        phoneLabel: 'Phone number',
        phonePlaceholder: 'e.g. 0985 898 965',
        emailLabel: 'Email',
        emailPlaceholder: 'ten@email.com',
        guestsLabel: 'Guests',
        dateTimeLabel: 'Arrival time',
        preferenceLabel: 'Preferred seats',
        preferenceHint: 'Select tables directly on the floor map on the left',
        prefNone: 'No preference',
        prefNearBar: 'Near ice-beer tap',
        prefOutdoor: 'Outdoor area',
        tableNumbersLabel: 'Table no.',
        tableNumbersPlaceholder: 'e.g. 6, 7',
        notesLabel: 'Notes',
        notesPlaceholder: 'Birthday, baby chair, special requests...',
        submitBtn: 'Submit',
        submittingBtn: 'Submitting...',
        resetBtn: 'Reset',
      },
      map: {
        legendAvailable: 'Available',
        legendSelected: 'Selected',
        legendBooked: 'Booked',
        legendTooSmall: 'Small capacity',
        suggestBtn: 'Suggest best table',
        mobileContinue: 'Continue',
        bookedTooltip: 'Already reserved',
        tooSmallTooltip: 'This table has fewer seats than your guest count',
        capacityWarning: 'Total capacity ({seats}) is less than {guests} guests — please add a table',
      },
      errors: {
        nameInvalid: 'Please enter at least 2 characters for your name.',
        phoneInvalid: 'Invalid Vietnamese phone number',
        emailRequired: 'Please enter your email address.',
        emailInvalid: 'Please enter a valid email address.',
        timePast: 'Arrival time cannot be in the past.',
        timeNotice: 'Please book at least 3 hours in advance. For urgent bookings, call hotline 0985 898 965.',
        timeHours: 'Opening hours are {open} – {close}.',
        maxTables: 'You can select at most {max} tables per booking.',
        tableInvalid: 'Table(s) {nums} do not exist on this floor.',
        tableBooked: 'Table(s) {nums} are already booked at this time.',
        deselectedNotice: 'Table(s) {nums} became reserved and were deselected.',
        noSuggestion: 'No available table matches on this floor.',
      },
      success: {
        title: 'Booking Confirmed!',
        codeLabel: 'Booking code',
        hotlineNote: 'Urgent? Call hotline 0985 898 965 / 0969 559 951',
        bookAnotherBtn: 'Book another',
        homeBtn: 'Back to home',
        addCalendarBtn: 'Add to calendar',
      },
      disabledNotice: {
        title: 'Online booking is temporarily paused',
        desc: 'Please call hotline 0985 898 965 / 0969 559 951 so our staff can reserve your table.',
      },
      process: {
        eyebrow: 'HALMAEK · 4 SIMPLE STEPS',
        title: 'TABLE BOOKING PROCESS',
        subtitle: 'Four simple steps to reserve your spot at Halmaek.',
        steps: [
          {
            title: 'Book',
            desc: 'Choose a floor and a table on the map, then fill in your details. You will receive an email confirming your booking together with your booking code.',
          },
          {
            title: 'Confirmation',
            desc: 'Halmaek will contact you to confirm your booking 3 hours before arrival so we can set up your table.',
          },
          {
            title: 'Arrive',
            desc: 'Show your booking code to our staff to be checked in and guided to your reserved table.',
          },
          {
            title: 'Enjoy & pay',
            desc: 'Order, enjoy our Ice Beer and Korean-style dishes, and pay at the counter or at your table when you finish.',
          },
        ],
        note: 'Your table is held for 15 minutes after the booked time. If you are running late, please call our hotline.',
      },
      cancellation: {
        eyebrow: 'RESERVATION POLICY',
        title: 'TABLE CANCELLATION / CHANGE POLICY',
        subtitle: 'Plans changed? Let us know early so we can rearrange tables for you and other guests.',
        items: [
          {
            title: 'Free change/cancellation 3+ hours ahead',
            desc: 'Cancel or change at least 3 hours before arrival: free of charge. You can change the time, table or number of guests.',
          },
          {
            title: 'How to cancel or change',
            desc: 'How: call our hotline 0985 898 965 / 0969 559 951, or email admin@yeokjeonvn.com with your booking code and registered phone number.',
          },
          {
            title: 'Cancellation confirmation',
            desc: 'Halmaek will confirm the cancellation/change by email or phone. A cancelled booking code is no longer valid.',
          },
          {
            title: '15-minute no-show policy',
            desc: 'No-show without notice: your table is held for 15 minutes after the booked time, then the booking is automatically cancelled.',
          },
          {
            title: 'Large groups & special events',
            desc: 'Large groups of 10+ or special occasions (birthdays, company parties): please call our hotline for table arrangement.',
          },
        ],
        contactTitle: 'Need to change or cancel?',
        contactDesc: 'Our team is happy to adjust your arrival time, change tables, or cancel your reservation.',
        callHotlineBtn: 'Call hotline',
        emailCancelBtn: 'Email to cancel',
        lookupLink: 'Look up / cancel with your booking code',
      },
      lookupModal: {
        title: 'LOOK UP / CANCEL BOOKING',
        subtitle: 'Enter your booking code and registered phone number to inspect or cancel your reservation.',
        codeLabel: 'Booking code',
        codePlaceholder: 'e.g. HM-261210-ABCD',
        phoneLabel: 'Phone number',
        phonePlaceholder: 'e.g. 0985898965',
        searchBtn: 'Look up booking',
        searchingBtn: 'Looking up...',
        notFoundError: 'No matching reservation found for this booking code and phone number.',
        rateLimitedError: 'Too many lookup attempts. Please try again in a few minutes.',
        cancelBtn: 'Cancel booking',
        confirmTitle: 'Confirm cancellation?',
        confirmDesc: 'Once cancelled, your booking code will no longer be valid and the table will be released.',
        confirmCancelBtn: 'Confirm cancel',
        keepBookingBtn: 'Keep reservation',
        tooLateMsg: 'Within 3 hours of arrival. Please call hotline 0985 898 965 for assistance.',
        cancelledBadge: 'This booking has already been cancelled.',
        cancelSuccessMsg: 'Your booking has been cancelled. A confirmation email has been sent.',
      },
    },
  },
  KR: {
    nav: {
      brand: '브랜드 스토리',
      menu: '추천 메뉴',
      media: '후기',
      blog: '스토리',
      bookNow: '지금 예약하기',
    },
    hero: {
      eyebrow: '한국 맥주 펍 - 한국 맥주 주점',
      titleTop: 'HALMAEK',
      titleBottom: '할머니 맥주',
      description:
        '정통 한국의 맛, 정겨운 안주, 그리고 잊지 못할 만남을 위한 공간.',
      cta: '메뉴 보기',
    },
    marquee: [
      '극강의 시원한 생맥주',
      '정통 한식 안주',
      'HALMAEK에서 만나요',
      '오늘도, 할맥!',
    ],
    story: {
      eyebrow: '한국 익산 · 1982',
      headingWhite: '브랜드 스토리',
      headingRed: 'YEOKJEON HALMAEK',
      description:
        '한국 익산역 앞 작은 주방에서 시작해 40여 년을 이어 왔습니다. 현재 Halmaek은 전 세계 1,000개 이상의 매장을 운영하고 있으며, 호찌민시 레라이 138번지의 베트남 1호점은 글로벌 1056번째 매장입니다.',
      storeHighlight: '글로벌 1056번째 매장이자 베트남 1호점입니다.',
      menuCardEyebrow: 'HALMAEK 메뉴',
      menuCardTitle: 'MUST\nHAVE\nMUST\nTRY',
      menuCardDesc: '몇 가지 안주를 함께 나누고, 슬러시 생맥주 한 잔을 더해 보세요.',
      menuCardBtn: '메뉴 보기',
    },
    signature: {
      headingTop: '시그니처 눈꽃 맥주',
      headingBottomWhite: '정성은',
      headingBottomRed: '한 방울 한 방울에',
      eyebrow: 'ORIGINAL ICE BEER',
      title: '눈꽃 맥주,\n단 하나뿐인 맛',
      description:
        '생맥주와 관련된 다수의 특허를 보유하고 있으며, 48시간 저온 숙성 후 -2°C로 제공해 윗면에 얇은 얼음 결정이 맺힙니다. 강렬한 시원함이 따끈한 안주와 어우러져 더할 나위 없습니다.',
      cta: '눈꽃 맥주 알아보기',
      badgeTitle: '눈꽃 맥주\n-2°C',
      badgeSub: '48시간 저온 숙성 • 냉동 잔',
      watchVideo: '눈꽃 맥주 영상 보기',
      bestMenuTitle: '맥주와 찰떡궁합 인기 메뉴',
    },
    experience: {
      eyebrow: '눈꽃 맥주, 음식, 친구와 함께',
      headingDark: '체험 둘러보기',
      headingWhite: 'HALMAEK',
      videoPlaceholder: '영상 업데이트 중',
    },
    testimonials: {
      eyebrow: 'HALMAEK',
      headingStart: '고객들은',
      headingRed: 'Halmaek 손님',
      headingEnd: '어떻게 말할까요?',
      ratingCaption: '5성급 서비스',
      description:
        'Halmaek 할머니 맥주 주점에서의 음식, 분위기, 즐거운 순간을 공유해 주세요.',
      authorName: 'Halmaek 손님',
      authorRole: '고객 후기',
      quotes: [
        '“생코코넛 맥주가 정말 놀라웠고 짜장 우동도 아주 맛있었어요. 매장도 깨끗해서 꼭 다시 올게요.”',
        '“음식 맛이 진하고 분위기도 활기차며 서비스도 친절해요. 친구들과 모이기에 딱 좋아요.”',
      ],
      igBioLine1: 'YEOKJEON GRANDMA BEER VIETNAM',
      igBioLine2: '한국 최초 오리지널 -2°C 눈꽃 맥주',
      igPostsLabel: '게시물',
      igFollowersLabel: '팔로워',
      igFollowingLabel: '팔로잉',
      igFollowBtn: '팔로잉',
      igMessageBtn: '메시지',
      igContactBtn: '연락',
    },
    cta: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heading: '할머니 맥주 주점에서 만나요!',
      description: '정통 한식의 맛, 아늑한 분위기, 친구와 나누는 잊지 못할 밤.',
      menuBtn: '메뉴 보기',
      bookBtn: '지금 예약하기',
    },
    news: {
      eyebrow: 'HALMAEK NEWS',
      headingWhite: '뉴스 &',
      headingRed: '브랜드 스토리',
      subtitle: '브랜드의 40년 여정과 정성 어린 요리, 한국 맥주 주점 문화를 깊이 있게 만나 보세요.',
      readMore: '전체 읽기',
      closeModal: '기사 닫기',
    },
    achievements: {
      headingWhite: '브랜드',
      headingRed: '성과',
      description: 'Yeokjeon Halmaek – 1982년 한국 익산에서 시작된 대표적인 한국식 맥주 주점 브랜드입니다.',
      stat1Value: '1000+',
      stat1Label: '전 세계 매장',
      stat2Value: '1056',
      stat2Label: '1056번째 매장',
      stat2Sub: '베트남 호찌민시 레라이 138번지',
    },
    newsletter: {
      headingWhite: '저희가',
      headingRed: '귀 기울입니다',
      subtitle: '이메일을 남겨 주시면 Halmaek의 알찬 혜택과 이벤트 소식을 가장 먼저 받아보실 수 있습니다!',
      placeholder: '이메일 주소',
      submit: '보내기',
      success: '구독해 주셔서 감사합니다! Halmaek 할머니 맥주 주점에 관심을 가져 주셔서 감사합니다.',
      invalid: '올바른 이메일 주소를 입력해 주세요.',
    },
    footer: {
      tagline:
        '한국의 맛 한 조각, 할머니 댁의 따뜻함이 한 상 가득. 맥주는 늘 시원하고, 음식은 늘 정통이며, 모임은 늘 잊지 못할 순간이 되는 곳입니다.',
      watermark: 'SINCE 1982',
      aboutTitle: '회사 소개',
      aboutLinks: {
        story: 'Halmaek 브랜드 스토리',
        iceBeer: 'Halmaek 눈꽃 맥주',
        experience: '공간 & 체험',
        news: '뉴스 & 스토리',
      },
      servicesTitle: '고객 서비스',
      serviceLinks: {
        menu: '전자 메뉴',
        booking: '온라인 예약',
        notices: '공식 공지',
      },
      contactTitle: 'YEOKJEON GRANDMA BEER VIETNAM',
      hotlineLabel: '예약 핫라인',
      emailLabel: '이메일',
      addressLabel: '매장 주소',
      addressValue: '호찌민시 벤탄동 레라이 138번지',
      viewMap: 'Google 지도에서 보기',
      copyright:
        'Copyright © CÔNG TY TNHH WORLD MOTION INTERNATIONAL VIETNAM. Designed by Nasani',
    },
    floating: {
      hotlineLabel: '예약 핫라인 0985 898 965',
      bookingLabel: '예약',
      topLabel: 'TOP',
    },
    popup: {
      eyebrow: '시그니처 시원한 체험 · -2°C',
      title: 'HALMAEK 눈꽃 맥주, 사이공에 정식 상륙',
      subtitle:
        '48시간 저온 숙성 후 급속 냉동 두툼한 잔에 따라 눈꽃 거품을 완성합니다. 1군 레라이 138번지 좌석을 지금 예약하세요.',
      cta: '지금 예약',
      dismissToday: '오늘은 그만 보기',
      close: '닫기',
    },
    bookingModal: {
      title: 'HALMAEK 온라인 예약',
      subtitle: 'YEOKJEON GRANDMA BEER VIETNAM · 138 Le Lai, Ben Thanh, HCMC',
      nameLabel: '성함',
      namePlaceholder: '성함을 입력해 주세요',
      phoneLabel: '연락처',
      phonePlaceholder: '09xx xxx xxx',
      dateLabel: '방문 날짜',
      timeLabel: '도착 시간',
      guestsLabel: '인원 수',
      notesLabel: '요청 사항 (선택)',
      notesPlaceholder: '예: 칸막이 좌석 필요, 생일 파티 등...',
      branchLabel: '매장',
      submit: '예약 확정',
      successTitle: '예약 요청이 접수되었습니다!',
      successDesc: 'Halmaek 팀이 예약 정보를 접수했으며, 곧 전화로 좌석을 확인해 드리겠습니다.',
      done: '완료',
      errorRequired: '성함과 올바른 연락처를 모두 입력해 주세요.',
    },
    videoModal: {
      title: '-2°C 눈꽃 맥주 서빙 비법',
      subtitle: '1982년 한국 익산에서 시작된 특허 저온 숙성 기술',
      step1: '01. 통을 -2°C 항온 환경에서 48시간 연속 저온 숙성',
      step2: '02. 두툼한 유리잔을 미리 깊이 급속 냉동',
      step3: '03. 따르는 순간 윗면에 부드럽고 섬세한 눈꽃 거품이 맺힘',
      close: '닫기',
    },
    menuPage: {
      titleTop: 'HALMAEK 엄선 메뉴',
      titleBottom: '을 위한',
      titleHighlight: '맥주 파티',
      bestEyebrow: '셰프 추천',
      bestTitle: 'MUST TRY MUST HAVE',
      bestDesc: 'Halmaek에서 매달 가장 인기 있고 사랑받는 시그니처 메뉴를 엄선했습니다.',
      pairingTitle1: '최고의 눈꽃 맥주,',
      pairingTitle2: '최고의 요리',
      pairingDesc: '정통 한식 주점 문화를 한 접시 한 접시에 담아 독특한 풍미와 잊기 어려운 여운, 사람들을 가까이 이어 주는 특별한 공간을 선사합니다.',
      menuEyebrow: '풍성한 선택',
      menuHeadingWhite: 'HALMAEK',
      menuHeadingRed: '시그니처 메뉴',
      categories: {
        all: '전체 메뉴',
        main: '메인 요리',
        side: '인기 사이드',
        dry: '마른안주 & 스낵',
        dessert: '디저트 & 빙과',
        rice: '밥 & 식사류',
        drinks: '맥주 & 음료',
      },
      dishOrderBtn: '예약하고 이 메뉴 맛보기',
      dishCloseBtn: '닫기',
      priceNote: '매장 참고 가격 (부가세 별도)',
    },
    aboutPage: {
      eyebrow: '1982년부터 이어온 한국 익산의 전통',
      headingWhite: '브랜드 스토리',
      headingRed: '',
      lead: '40여 년 전 한국 익산역 앞의 따뜻한 작은 주방에서 시작한 Yeokjeon Halmaek은 할머니의 마음 같은 환대로, 푸짐하게 나누는 요리와 시그니처 -2°C 눈꽃 맥주를 선보입니다.',
      stats: {
        foundedYear: '1982',
        foundedLabel: '한국 익산역 앞에서 창업',
        historyYears: '40+',
        historyLabel: '년의 맛의 전통',
        storesCount: '1,000+',
        storesLabel: '한국 및 해외 총 매장 수',
        beerTemp: '-2°C',
        beerTempLabel: '48시간 숙성 눈꽃 맥주',
      },
      philosophyTitle: '할머니 집의 온기와 함께 나누는 식탁',
      philosophyDesc:
        '할머니 댁에 가면 늘 김이 모락모락 나는 푸짐한 음식이 있듯, Halmaek 베트남 매장은 특허 -2°C 눈꽃 맥주 공법을 그대로 지키며 한식 60%, 베트남식 40%의 개성 있는 메뉴를 선보입니다.',
      timelineTitle: '익산역에서 사이공까지\n40년의 여정',
      milestones: [
        {
          year: '1982',
          title: '익산역 앞 작은 주방',
          desc: '익산역 맞은편에 첫 매장을 열고, 속을 데우는 안주와 시원한 생맥주로 밤늦게 귀가하는 손님을 맞이했습니다.',
        },
        {
          year: '2016',
          title: '-2°C 눈꽃 맥주 특허 최초 도입',
          desc: '48시간 영하 숙성과 급속 냉동 잔 서빙 방식을 도입해 한국에 눈꽃 맥주 열풍을 일으켰습니다.',
        },
        {
          year: '2020',
          title: '1,000개 매장 돌파 및 연이은 수상',
          desc: '2019–2026년 한국 우수 프랜차이즈 브랜드로 연속 선정되었고, 전국 매장 수가 1,000개를 넘어섰습니다.',
        },
        {
          year: '2024',
          title: '동남아시아로 확장',
          desc: '인도네시아에 4개 매장을 성공적으로 열고 베트남 호찌민시에 정식 진출했습니다.',
        },
        {
          year: '2026',
          title: '글로벌 1056번째 매장 · 베트남 1호점',
          desc: '베트남에 처음 진출한 글로벌 1056번째 매장입니다.',
        },
      ],
      patentEyebrow: '눈꽃 맥주 – 한 방울 한 방울이 특별합니다',
      patentHeading: '눈꽃 맥주 -2°C, 감정을 터뜨리다',
      patentSub: '독점 저온 숙성 기술 덕분입니다',
      patentDesc:
        '첫 모금이 입술에 닿는 순간, -2°C의 부드러운 눈꽃 거품이 신선한 맥아 향을 마지막 한 모금까지 지켜 주며 모든 한국식 모임의 순간을 빛내 줍니다.',
      iceFeature1Title: '품질\n보증.',
      iceFeature1Desc: '보관부터 잔에 따르는 순간까지 세심하게 관리합니다.',
      iceFeature2Title: '독점\n기술.',
      iceFeature2Desc: '한국에서 특허를 받은 냉각 맥주 공법입니다.',
      iceLeftTitle: '가장 맛있는 온도\n저온숙성 생맥주',
      iceCaption: '생맥주를 영하의 저온으로 48시간 숙성합니다.',
      icePatentTitle: '저온 숙성 맥주 브랜드 중\n국내 유일 특허권 소유',
      iceIcons: [
        { label: '온도', value: '-2°C', sub: '저온 숙성' },
        { label: '시간', value: '48시간', sub: '48시간 연속 숙성' },
        { label: '잔', value: '급속 냉동', sub: '얼음처럼 차가운 유리잔' },
      ],
      faq: {
        title1: '자주 묻는',
        title2: '질문',
        answerLabel: 'HALMAEK 답변',
        items: [
          { q: '외식업이나 프랜차이즈 경험이 꼭 필요한가요?', a: 'Halmaek은 외식·음료 업계 운영 경험이 있는 파트너를 우선합니다.' },
          { q: '최소 준비 자금은 얼마인가요?', a: '핫라인 0985 898 965 / 0969 559 951 또는 admin@yeokjeonvn.com 으로 문의해 주시면 자세히 안내해 드립니다.' },
          { q: '보통 어떤 비용이 발생하나요?', a: '핫라인 0985 898 965 / 0969 559 951 또는 admin@yeokjeonvn.com 으로 문의해 주시면 자세히 안내해 드립니다.' },
          { q: '시공 및 매장 세팅은 어떤 방식이 있나요?', a: '핫라인 0985 898 965 / 0969 559 951 또는 admin@yeokjeonvn.com 으로 문의해 주시면 자세히 안내해 드립니다.' },
          { q: 'Halmaek은 프랜차이즈 파트너에게 어떤 지원을 하나요?', a: '핫라인 0985 898 965 / 0969 559 951 또는 admin@yeokjeonvn.com 으로 문의해 주시면 자세히 안내해 드립니다.' },
        ],
      },
    },
    bookingPage: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heroTitle: '예약',
      heroSubtitle: '층과 원하는 테이블을 선택하시면 Halmaek이 모임 자리를 준비해 드립니다.',
      floorLabel: '층',
      tablesCountUnit: '테이블',
      seatsUnit: '석',
      form: {
        floorLabel: '층',
        nameLabel: '성함',
        namePlaceholder: '성함을 입력해 주세요',
        phoneLabel: '전화번호',
        phonePlaceholder: '예: 0985 898 965',
        emailLabel: '이메일',
        emailPlaceholder: 'ten@email.com',
        guestsLabel: '인원',
        dateTimeLabel: '도착 시간',
        preferenceLabel: '좌석 선호',
        preferenceHint: '왼쪽 평면도에서 원하는 테이블을 직접 클릭해 선택하세요',
        prefNone: '특별한 요청 없음',
        prefNearBar: '맥주 바 근처',
        prefOutdoor: '야외 테라스 구역',
        tableNumbersLabel: '테이블 번호',
        tableNumbersPlaceholder: '예: 6, 7',
        notesLabel: '메모',
        notesPlaceholder: '생일 파티, 아기 의자, 특별 요청 등...',
        submitBtn: '제출',
        submittingBtn: '제출 중...',
        resetBtn: '초기화',
      },
      map: {
        legendAvailable: '예약 가능',
        legendSelected: '선택됨',
        legendBooked: '예약됨',
        legendTooSmall: '좌석 수 부족',
        suggestBtn: '적합한 테이블 추천',
        mobileContinue: '계속',
        bookedTooltip: '이미 예약됨',
        tooSmallTooltip: '이 테이블의 좌석 수가 입력하신 인원보다 적습니다',
        capacityWarning: '총 좌석 수({seats})가 {guests}명보다 적습니다. 테이블을 더 선택해 주세요',
      },
      errors: {
        nameInvalid: '성함을 2자 이상 입력해 주세요.',
        phoneInvalid: '휴대전화 번호 형식이 올바르지 않습니다',
        emailRequired: '이메일 주소를 입력해 주세요.',
        emailInvalid: '이메일 형식이 올바르지 않습니다.',
        timePast: '도착 시간은 현재 시간보다 이전일 수 없습니다.',
        timeNotice: '최소 3시간 전에 예약해 주세요. 급한 경우 핫라인 0985 898 965 로 전화해 주세요.',
        timeHours: '영업시간은 {open} – {close} 입니다.',
        maxTables: '한 번에 최대 {max}개 테이블까지 선택할 수 있습니다.',
        tableInvalid: '현재 층에는 {nums}번 테이블이 없습니다.',
        tableBooked: '{nums}번 테이블은 해당 시간대에 이미 예약되었습니다.',
        deselectedNotice: '{nums}번 테이블은 다른 고객이 예약하여 선택이 취소되었습니다.',
        noSuggestion: '현재 층에 적합한 빈 테이블이 없습니다.',
      },
      success: {
        title: '예약이 완료되었습니다!',
        codeLabel: '예약 번호',
        hotlineNote: '급하신가요? 핫라인 0985 898 965 / 0969 559 951 로 전화해 주세요',
        bookAnotherBtn: '계속 예약하기',
        homeBtn: '홈으로 돌아가기',
        addCalendarBtn: '캘린더에 추가',
      },
      disabledNotice: {
        title: '온라인 예약이 아직 열리지 않았습니다',
        desc: '핫라인 0985 898 965 / 0969 559 951 로 전화해 주시면 직원이 좌석을 확보해 드립니다.',
      },
      process: {
        eyebrow: 'HALMAEK · 간단한 4단계',
        title: '예약 절차',
        subtitle: '단 4단계로 간편하게 Halmaek 좌석을 예약하세요.',
        steps: [
          {
            title: '예약',
            desc: '평면도에서 층과 테이블을 선택하고 정보를 입력하세요. 예약 완료 이메일과 예약 코드가 발송됩니다.',
          },
          {
            title: '정보 확인',
            desc: 'Halmaek이 방문 3시간 전에 연락드려 예약 정보를 확인하고 테이블을 준비해 드립니다.',
          },
          {
            title: '방문',
            desc: '직원에게 예약 코드를 보여 주시면 확인 후 예약하신 테이블로 안내해 드립니다.',
          },
          {
            title: '즐기고 결제하기',
            desc: '주문 후 눈꽃 맥주와 한식 안주를 즐기시고, 식사가 끝나면 카운터 또는 테이블에서 결제해 주세요.',
          },
        ],
        note: '테이블은 예약 시간부터 15분간 유지됩니다. 늦으실 경우 핫라인으로 전화해 주세요.',
      },
      cancellation: {
        eyebrow: '변경·취소 정책',
        title: '예약 취소/변경 안내',
        subtitle: '일정이 바뀌셨나요? 미리 알려 주시면 다른 고객님과 함께 좌석을 다시 조정해 드립니다.',
        items: [
          {
            title: '3시간 이상 전이면 무료 변경·취소',
            desc: '방문 3시간 전까지 취소 또는 변경은 무료입니다. 시간, 테이블, 인원을 변경할 수 있습니다.',
          },
          {
            title: '취소/변경 방법',
            desc: '방법: 핫라인 0985 898 965 / 0969 559 951 로 전화하시거나 admin@yeokjeonvn.com 으로 예약 코드와 등록한 전화번호를 함께 보내 주세요.',
          },
          {
            title: '변경·취소 확인',
            desc: 'Halmaek이 이메일 또는 전화로 취소/변경을 확인해 드리며, 취소된 예약 코드는 더 이상 유효하지 않습니다.',
          },
          {
            title: '미방문 시 유지 규정',
            desc: '미방문 및 미연락 시: 테이블은 예약 시간부터 15분간 유지되며 이후 예약은 자동으로 취소됩니다.',
          },
          {
            title: '단체 및 특별 모임',
            desc: '10인 이상 단체 또는 특별한 날(생일, 회사 모임)은 핫라인으로 전화해 주시면 좌석을 안내해 드립니다.',
          },
        ],
        contactTitle: '예약을 변경하거나 취소하고 싶으신가요?',
        contactDesc: '저희 팀이 도착 시간 변경, 테이블 변경, 예약 취소를 언제든지 도와 드립니다.',
        callHotlineBtn: '핫라인 전화',
        emailCancelBtn: '이메일로 취소',
        lookupLink: '예약 코드로 조회/취소',
      },
      lookupModal: {
        title: '예약 코드로 조회 / 취소',
        subtitle: '예약을 조회하거나 취소하려면 예약 코드와 등록한 전화번호를 입력해 주세요.',
        codeLabel: '예약 코드',
        codePlaceholder: '예: HM-261210-ABCD',
        phoneLabel: '연락처',
        phonePlaceholder: '예: 0985898965',
        searchBtn: '예약 조회',
        searchingBtn: '조회 중...',
        notFoundError: '해당 예약 코드와 전화번호에 일치하는 예약을 찾을 수 없습니다.',
        rateLimitedError: '조회 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
        cancelBtn: '예약 취소',
        confirmTitle: '이 예약을 취소하시겠습니까?',
        confirmDesc: '취소하면 예약 코드는 즉시 무효가 되며 해당 테이블은 다른 고객이 예약할 수 있게 됩니다.',
        confirmCancelBtn: '취소 확인',
        keepBookingBtn: '예약 유지',
        tooLateMsg: '방문까지 3시간이 남지 않았습니다. 핫라인 0985 898 965 로 전화해 매장에서 처리해 드립니다.',
        cancelledBadge: '이 예약은 이미 취소되었습니다.',
        cancelSuccessMsg: '예약이 취소되었으며 확인 이메일을 발송했습니다.',
      },
    },
  },
};
