export type Language = 'VN' | 'EN' | 'CN';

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
      headingTop: 'TUYỆT TÁC BIA TUYẾT -',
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
      timelineTitle: 'HÀNH TRÌNH 40 NĂM TỪ GA IKSAN ĐẾN SÀI GÒN',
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
      headingTop: 'SIGNATURE ICE BEER -',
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
      timelineTitle: '40-YEAR JOURNEY FROM IKSAN TO SAIGON',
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
  CN: {
    nav: {
      brand: '品牌故事',
      menu: '精选菜单',
      media: '评价',
      blog: '故事专栏',
      bookNow: '立即订座',
    },
    hero: {
      eyebrow: '韩国啤酒酒馆 - 한국 맥주 주점',
      titleTop: 'HALMAEK',
      titleBottom: '外婆的冰啤酒',
      description:
        '地道韩国风味、暖心下酒佳肴，以及专为难忘相聚打造的欢聚空间。',
      cta: '探索菜单',
    },
    marquee: [
      '极致冰爽生啤',
      '地道韩式下酒菜',
      '相聚 HALMAEK',
      '오늘도, 할맥!',
    ],
    story: {
      eyebrow: '源自韩国益山 · 1982',
      headingWhite: '品牌故事',
      headingRed: 'YEOKJEON HALMAEK',
      description:
        '从韩国益山火车站前的一间小厨房起步，已走过四十余载。如今 Halmaek 在全球拥有超过 1000 家门店，位于胡志明市黎来街 138 号的越南首店，正是全球第 1056 家门店。',
      storeHighlight: '这是全球第 1056 家门店，也是越南的第一家门店。',
      menuCardEyebrow: 'HALMAEK 菜单',
      menuCardTitle: 'MUST\nHAVE\nMUST\nTRY',
      menuCardDesc: '点上几道共享美食，搭配一杯冰沙生啤，尽享微醺时光。',
      menuCardBtn: '查看菜单',
    },
    signature: {
      headingTop: '招牌雪花冰啤 -',
      headingBottomWhite: '匠心凝于',
      headingBottomRed: '每一滴酒液',
      eyebrow: 'ORIGINAL ICE BEER',
      title: '雪花冰啤，\n独一无二',
      description:
        '拥有多项与鲜啤相关的专利，啤酒经 48 小时低温熟成，酒温达 -2°C，酒面浮现一层薄薄的冰晶。极致清爽的口感与热腾腾的美食相融，再美妙不过。',
      cta: '探索雪花冰啤',
      badgeTitle: '雪花冰啤\n-2°C',
      badgeSub: '48小时低温熟成 • 急冻酒杯',
      watchVideo: '观看雪花冰啤视频',
      bestMenuTitle: '冰啤绝配人气菜单',
    },
    experience: {
      eyebrow: '雪花冰啤、美食与好友相聚',
      headingDark: '探索体验',
      headingWhite: 'HALMAEK',
      videoPlaceholder: '视频更新中',
    },
    testimonials: {
      eyebrow: 'HALMAEK',
      headingStart: '听听',
      headingRed: 'Halmaek 食客',
      headingEnd: '怎么说？',
      ratingCaption: '五星服务',
      description:
        '分享您在 Halmaek 外婆啤酒馆的美食体验、氛围感受与欢乐瞬间。',
      authorName: 'Halmaek 食客',
      authorRole: '顾客评价',
      quotes: [
        '“鲜椰子冰啤非常惊艳，炸酱乌冬面也超级好吃。环境干净整洁，下次一定会再来。”',
        '“菜品浓郁够味，现场气氛热闹，服务也非常热情，特别适合和朋友聚会。”',
      ],
      igBioLine1: 'YEOKJEON GRANDMA BEER VIETNAM',
      igBioLine2: '韩国首创原味 -2°C 雪花冰啤',
      igPostsLabel: '帖子',
      igFollowersLabel: '粉丝',
      igFollowingLabel: '关注',
      igFollowBtn: '关注',
      igMessageBtn: '私信',
      igContactBtn: '联系',
    },
    cta: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heading: '相约外婆啤酒馆！',
      description: '地道韩式美味、温馨氛围与好友畅聊的难忘夜晚。',
      menuBtn: '查看菜单',
      bookBtn: '立即订座',
    },
    news: {
      eyebrow: 'HALMAEK NEWS',
      headingWhite: '新闻与',
      headingRed: '品牌故事',
      subtitle: '深入探索品牌四十年历程、匠心料理与韩国啤酒屋文化。',
      readMore: '阅读全文',
      closeModal: '关闭文章',
    },
    achievements: {
      headingWhite: '品牌',
      headingRed: '成就',
      description: 'Yeokjeon Halmaek – 源自 1982 年韩国益山的知名韩式啤酒屋品牌。',
      stat1Value: '1000+',
      stat1Label: '全球门店',
      stat2Value: '1056',
      stat2Label: '第 1056 家门店',
      stat2Sub: '越南胡志明市黎来街 138 号',
    },
    newsletter: {
      headingWhite: '我们',
      headingRed: '倾听您的声音',
      subtitle: '留下您的邮箱，及时获取 Halmaek 的精彩优惠活动！',
      placeholder: '您的电子邮箱',
      submit: '发送',
      success: '订阅成功！感谢关注 Halmaek 外婆啤酒馆。',
      invalid: '请输入有效的电子邮箱地址。',
    },
    footer: {
      tagline:
        '一缕韩式风味，满桌外婆温情。在这里，啤酒永远冰爽，美食永远地道，欢聚永远难忘。',
      watermark: 'SINCE 1982',
      aboutTitle: '关于我们',
      aboutLinks: {
        story: 'Halmaek 品牌故事',
        iceBeer: 'Halmaek 雪花冰啤',
        experience: '空间与体验',
        news: '新闻与故事',
      },
      servicesTitle: '顾客服务',
      serviceLinks: {
        menu: '电子菜单',
        booking: '在线订座',
        notices: '官方公告',
      },
      contactTitle: 'YEOKJEON GRANDMA BEER VIETNAM',
      hotlineLabel: '订座热线',
      emailLabel: '电子邮箱',
      addressLabel: '门店地址',
      addressValue: '胡志明市滨城坊黎来街 138 号',
      viewMap: '在 Google 地图中查看',
      copyright:
        'Copyright © CÔNG TY TNHH WORLD MOTION INTERNATIONAL VIETNAM. Designed by Nasani',
    },
    floating: {
      hotlineLabel: '订座热线 0985 898 965',
      bookingLabel: '订座',
      topLabel: 'TOP',
    },
    popup: {
      eyebrow: '招牌冰爽体验 · -2°C',
      title: 'HALMAEK 雪花冰啤正式登陆西贡',
      subtitle:
        '48小时低温熟成，倒入急冻厚杯凝结雪花冰沫。立即预订第一郡黎来街 138 号席位。',
      cta: '立即预订',
      dismissToday: '今日不再显示',
      close: '关闭',
    },
    bookingModal: {
      title: '在线订座 HALMAEK',
      subtitle: 'YEOKJEON GRANDMA BEER VIETNAM · 138 Le Lai, Ben Thanh, HCMC',
      nameLabel: '您的姓名',
      namePlaceholder: '请输入姓名',
      phoneLabel: '联系电话',
      phonePlaceholder: '09xx xxx xxx',
      dateLabel: '用餐日期',
      timeLabel: '到店时间',
      guestsLabel: '用餐人数',
      notesLabel: '备注需求（选填）',
      notesPlaceholder: '例如：需要卡座、生日聚会等...',
      branchLabel: '门店',
      submit: '确认订座',
      successTitle: '订座申请已提交！',
      successDesc: 'Halmaek 团队已收到您的预订信息，将很快致电与您确认桌位。',
      done: '完成',
      errorRequired: '请填写完整的姓名和有效联系电话。',
    },
    videoModal: {
      title: '-2°C 雪花冰啤侍酒工艺',
      subtitle: '源自 1982 年韩国益山的专利低温熟成技术',
      step1: '01. 酒桶在 -2°C 恒温环境中连续低温熟成 48 小时',
      step2: '02. 厚壁玻璃酒杯提前深度急冻处理',
      step3: '03. 斟酒瞬间在表面凝结出绵密细腻的雪花冰沫',
      close: '关闭',
    },
    menuPage: {
      titleTop: 'HALMAEK 严选美味',
      titleBottom: '敬',
      titleHighlight: '啤酒聚会',
      bestEyebrow: '主厨推荐',
      bestTitle: 'MUST TRY MUST HAVE',
      bestDesc: '精选 Halmaek 每月人气最高、最受食客喜爱的招牌美味。',
      pairingTitle1: '顶级雪花冰啤，',
      pairingTitle2: '超赞美味佳肴',
      pairingDesc: '将地道韩式酒馆文化融入每一道菜，独特风味、令人难忘的回味，以及拉近彼此距离的特别空间。',
      menuEyebrow: '丰富选择',
      menuHeadingWhite: 'HALMAEK',
      menuHeadingRed: '招牌菜单',
      categories: {
        all: '全部菜品',
        main: '主菜硬菜',
        side: '人气配菜',
        dry: '干货零嘴',
        dessert: '甜品冰点',
        rice: '米饭主食',
        drinks: '冰啤与饮品',
      },
      dishOrderBtn: '订座品尝此菜品',
      dishCloseBtn: '关闭',
      priceNote: '门店参考价（未含增值税）',
    },
    aboutPage: {
      eyebrow: '1982 年传承至今 · 韩国益山',
      headingWhite: '品牌故事',
      headingRed: '',
      lead: '四十余年前始于韩国益山火车站前的温暖小厨，Yeokjeon Halmaek 秉持外婆般的待客之道——分量十足的共享佳肴与招牌 -2°C 雪花冰啤。',
      stats: {
        foundedYear: '1982',
        foundedLabel: '创立于韩国益山站前',
        historyYears: '40+',
        historyLabel: '年风味传承',
        storesCount: '1,000+',
        storesLabel: '韩国及海外门店总数',
        beerTemp: '-2°C',
        beerTempLabel: '48小时熟成雪花冰啤',
      },
      philosophyTitle: '外婆家的温暖与共享餐桌',
      philosophyDesc:
        '如同回到外婆家总有热气腾腾的丰盛菜肴，Halmaek 越南门店完整保留专利 -2°C 雪花冰啤工艺，并呈现 60% 韩式经典与 40% 越式亲切风味的特色菜单。',
      timelineTitle: '从益山站到西贡的四十年历程',
      milestones: [
        {
          year: '1982',
          title: '益山火车站前的小厨房',
          desc: '首家门店在益山火车站对面开业，以暖胃下酒菜与冰凉生啤迎候夜归旅人。',
        },
        {
          year: '2016',
          title: '首创 -2°C 雪花冰啤专利',
          desc: '推出 48 小时零下熟成与急冻杯侍酒工艺，在韩国掀起雪花冰啤风潮。',
        },
        {
          year: '2020',
          title: '突破 1,000 家门店并蝉联大奖',
          desc: '2019–2026 年连续荣获韩国优秀连锁品牌荣誉，全国门店规模突破千家。',
        },
        {
          year: '2024',
          title: '迈向东南亚版图',
          desc: '在印尼成功开设 4 家门店，并正式登陆越南胡志明市。',
        },
        {
          year: '2026',
          title: '全球第 1056 家门店 · 越南首店',
          desc: '首次登陆越南，全球第 1056 家门店。',
        },
      ],
      patentEyebrow: '雪花冰啤 – 每一滴都与众不同',
      patentHeading: '雪花冰啤 -2°C，点燃情绪',
      patentSub: '源自独家低温熟成技术',
      patentDesc:
        '第一口轻触双唇，-2°C 绵密雪沫将鲜麦香气锁至最后一口，点亮每一次韩式欢聚时刻。',
    },
    bookingPage: {
      eyebrow: 'HALMAEK · KOREAN TABLE',
      heroTitle: '订座',
      heroSubtitle: '选择楼层与心仪餐桌，让 Halmaek 为您预留欢聚席位。',
      floorLabel: '楼层',
      tablesCountUnit: '桌',
      seatsUnit: '座',
      form: {
        floorLabel: '楼层',
        nameLabel: '姓名',
        namePlaceholder: '请输入您的姓名',
        phoneLabel: '电话',
        phonePlaceholder: '例如：0985 898 965',
        emailLabel: '电子邮箱',
        emailPlaceholder: 'ten@email.com',
        guestsLabel: '人数',
        dateTimeLabel: '到店时间',
        preferenceLabel: '座位偏好',
        preferenceHint: '请在左侧平面图上直接点击选座',
        prefNone: '无特别要求',
        prefNearBar: '靠近冰啤吧台',
        prefOutdoor: '户外露台区',
        tableNumbersLabel: '桌号',
        tableNumbersPlaceholder: '例如：6, 7',
        notesLabel: '备注',
        notesPlaceholder: '生日聚会、儿童座椅、特殊需求...',
        submitBtn: '提交',
        submittingBtn: '提交中...',
        resetBtn: '重置',
      },
      map: {
        legendAvailable: '空闲',
        legendSelected: '已选',
        legendBooked: '已订',
        legendTooSmall: '座位数较少',
        suggestBtn: '推荐合适餐桌',
        mobileContinue: '继续',
        bookedTooltip: '已被预订',
        tooSmallTooltip: '此桌座位数少于您填写的人数',
        capacityWarning: '总座位数（{seats}）少于 {guests} 位宾客，请加选餐桌',
      },
      errors: {
        nameInvalid: '请输入至少 2 个字的姓名。',
        phoneInvalid: '手机号码格式不正确',
        emailRequired: '请输入电子邮箱地址。',
        emailInvalid: '电子邮箱格式不正确。',
        timePast: '到店时间不能早于当前时间。',
        timeNotice: '请至少提前 3 小时预订。如有紧急需求，请致电热线 0985 898 965。',
        timeHours: '营业时间为 {open} – {close}。',
        maxTables: '每次最多选择 {max} 张餐桌。',
        tableInvalid: '当前楼层不存在桌号 {nums}。',
        tableBooked: '桌号 {nums} 在该时段已被预订。',
        deselectedNotice: '桌号 {nums} 已被其他顾客预订，系统已取消选择。',
        noSuggestion: '当前楼层暂无合适空桌。',
      },
      success: {
        title: '订座成功！',
        codeLabel: '预订编号',
        hotlineNote: '如需加急？请致电热线 0985 898 965 / 0969 559 951',
        bookAnotherBtn: '继续预订',
        homeBtn: '返回首页',
        addCalendarBtn: '添加到日历',
      },
      disabledNotice: {
        title: '线上订座暂未开放',
        desc: '请致电热线 0985 898 965 / 0969 559 951 由门店工作人员为您留座。',
      },
      process: {
        eyebrow: 'HALMAEK · 简单四步',
        title: '订座流程',
        subtitle: '只需四步，轻松预订 Halmaek 座位。',
        steps: [
          {
            title: '订座',
            desc: '在平面图上选择楼层和桌号，并填写信息。系统将发送订座成功邮件及您的订座码。',
          },
          {
            title: '确认信息',
            desc: 'Halmaek 将在到店前 3 小时联系您确认订座信息，并为您安排好桌位。',
          },
          {
            title: '到店',
            desc: '请向店员出示订座码，核对后由店员带您前往已预订的桌位。',
          },
          {
            title: '享用与结账',
            desc: '点餐并享用雪花啤酒与韩式美食，用餐结束后在收银台或桌边结账。',
          },
        ],
        note: '桌位自预订时间起保留 15 分钟。如需迟到，请致电热线。',
      },
      cancellation: {
        eyebrow: '退改政策',
        title: '订座取消/更改说明',
        subtitle: '行程有变？请尽早告知，我们将为您和其他顾客重新安排桌位。',
        items: [
          {
            title: '提前 3 小时以上免费退改',
            desc: '到店前至少 3 小时取消或更改：免费。可更改时间、桌位或人数。',
          },
          {
            title: '取消/更改方式',
            desc: '方式：致电热线 0985 898 965 / 0969 559 951，或发送邮件至 admin@yeokjeonvn.com，并附上订座码和登记的电话号码。',
          },
          {
            title: '确认退改',
            desc: 'Halmaek 将通过邮件或电话确认取消/更改，已取消的订座码将失效。',
          },
          {
            title: '超时未到保留规则',
            desc: '未到店且未通知：桌位自预订时间起保留 15 分钟，之后订座将自动取消。',
          },
          {
            title: '团体及特殊聚会',
            desc: '10 人以上团体或特殊场合（生日、公司聚会）：请致电热线，我们为您安排桌位。',
          },
        ],
        contactTitle: '需要更改或取消订座？',
        contactDesc: '我们的团队随时协助您调整到店时间、更换桌位或取消预订。',
        callHotlineBtn: '致电热线',
        emailCancelBtn: '邮件取消',
        lookupLink: '凭订座码查询/取消',
      },
      lookupModal: {
        title: '凭订座码查询 / 取消',
        subtitle: '请输入订座码和登记的电话号码以查看或取消预订。',
        codeLabel: '订座码',
        codePlaceholder: '例如：HM-261210-ABCD',
        phoneLabel: '联系电话',
        phonePlaceholder: '例如：0985898965',
        searchBtn: '查询订座',
        searchingBtn: '正在查询...',
        notFoundError: '未找到与该订座码和电话号码匹配的预订记录。',
        rateLimitedError: '查询次数过多，请稍后再试。',
        cancelBtn: '取消订座',
        confirmTitle: '确认取消该订座？',
        confirmDesc: '取消后订座码将立即失效，该桌位将重新开放给其他顾客预订。',
        confirmCancelBtn: '确认取消',
        keepBookingBtn: '保留订座',
        tooLateMsg: '距离到店不足 3 小时，请致电热线 0985 898 965 联系门店处理。',
        cancelledBadge: '该订座已取消。',
        cancelSuccessMsg: '订座已成功取消，确认邮件已发送至您的邮箱。',
      },
    },
  },
};
