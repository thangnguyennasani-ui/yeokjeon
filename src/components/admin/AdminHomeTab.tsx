import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Language } from '../../i18n/translations';
import { MEDIA_ASSETS } from '../../data/brandData';
import { SiteContent } from '../../data/defaultContent';
import { CollapsibleCard, ImageSlot, TriLangField } from './AdminFields';

interface AdminHomeTabProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  serverStorageWritable: boolean;
}

export const AdminHomeTab: React.FC<AdminHomeTabProps> = ({
  draft,
  updateDraft,
  onNotify,
  serverStorageWritable,
}) => {
  const setI18n = <K extends keyof SiteContent['i18n']['VN']>(
    section: K,
    field: keyof SiteContent['i18n']['VN'][K],
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        ...prev.i18n,
        [lang]: {
          ...prev.i18n[lang],
          [section]: {
            ...(prev.i18n[lang][section] as object),
            [field]: val,
          },
        },
      },
    }));
  };

  const getTri = <K extends keyof SiteContent['i18n']['VN']>(
    section: K,
    field: keyof SiteContent['i18n']['VN'][K]
  ): Record<Language, string> => ({
    VN: String(draft.i18n.VN[section][field] ?? ''),
    EN: String(draft.i18n.EN[section][field] ?? ''),
    CN: String(draft.i18n.CN[section][field] ?? ''),
  });

  const setMedia = (key: keyof SiteContent['media'], url: string) => {
    updateDraft((prev) => ({ ...prev, media: { ...prev.media, [key]: url } }));
  };

  const setAlt = (key: string, alt: string) => {
    updateDraft((prev) => ({ ...prev, mediaAlts: { ...prev.mediaAlts, [key]: alt } }));
  };

  // Marquee helpers
  const marqueeCount = Math.max(
    draft.i18n.VN.marquee.length,
    draft.i18n.EN.marquee.length,
    draft.i18n.CN.marquee.length
  );

  const updateMarqueeItem = (idx: number, lang: Language, val: string) => {
    updateDraft((prev) => {
      const next = [...prev.i18n[lang].marquee];
      next[idx] = val;
      return {
        ...prev,
        i18n: {
          ...prev.i18n,
          [lang]: { ...prev.i18n[lang], marquee: next },
        },
      };
    });
  };

  const addMarqueeItem = () => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        VN: { ...prev.i18n.VN, marquee: [...prev.i18n.VN.marquee, 'CÂU CHỮ MỚI'] },
        EN: { ...prev.i18n.EN, marquee: [...prev.i18n.EN.marquee, 'NEW MARQUEE ITEM'] },
        CN: { ...prev.i18n.CN, marquee: [...prev.i18n.CN.marquee, '新滚动标语'] },
      },
    }));
  };

  const removeMarqueeItem = (idx: number) => {
    if (marqueeCount <= 1) return;
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        VN: { ...prev.i18n.VN, marquee: prev.i18n.VN.marquee.filter((_, i) => i !== idx) },
        EN: { ...prev.i18n.EN, marquee: prev.i18n.EN.marquee.filter((_, i) => i !== idx) },
        CN: { ...prev.i18n.CN, marquee: prev.i18n.CN.marquee.filter((_, i) => i !== idx) },
      },
    }));
  };

  const moveMarqueeItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= marqueeCount) return;
    updateDraft((prev) => {
      const swap = (arr: string[]) => {
        const next = [...arr];
        [next[idx], next[target]] = [next[target], next[idx]];
        return next;
      };
      return {
        ...prev,
        i18n: {
          VN: { ...prev.i18n.VN, marquee: swap(prev.i18n.VN.marquee) },
          EN: { ...prev.i18n.EN, marquee: swap(prev.i18n.EN.marquee) },
          CN: { ...prev.i18n.CN, marquee: swap(prev.i18n.CN.marquee) },
        },
      };
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. HERO */}
      <CollapsibleCard title="1. Hero (Màn hình đầu tiên)" defaultOpen>
        <ImageSlot
          label="Ảnh nền Hero"
          url={draft.media.heroBg}
          alt={draft.mediaAlts.heroBg}
          defaultUrl={MEDIA_ASSETS.heroBg}
          onChangeUrl={(u) => setMedia('heroBg', u)}
          onChangeAlt={(a) => setAlt('heroBg', a)}
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Nhãn nhỏ trên tiêu đề (Eyebrow)"
          values={getTri('hero', 'eyebrow')}
          onChange={(l, v) => setI18n('hero', 'eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề dòng 1 (Trắng)"
          required
          values={getTri('hero', 'titleTop')}
          onChange={(l, v) => setI18n('hero', 'titleTop', l, v)}
        />
        <TriLangField
          label="Tiêu đề dòng 2 (Đỏ)"
          required
          values={getTri('hero', 'titleBottom')}
          onChange={(l, v) => setI18n('hero', 'titleBottom', l, v)}
        />
        <TriLangField
          label="Đoạn mô tả Hero"
          multiline
          showMarkupHint
          values={getTri('hero', 'description')}
          onChange={(l, v) => setI18n('hero', 'description', l, v)}
        />
        <TriLangField
          label="Nút hành động (CTA)"
          values={getTri('hero', 'cta')}
          onChange={(l, v) => setI18n('hero', 'cta', l, v)}
        />
      </CollapsibleCard>

      {/* 2. MARQUEE */}
      <CollapsibleCard title="2. Dải chữ chạy đỏ (Marquee)">
        <div className="space-y-3">
          {Array.from({ length: marqueeCount }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Mục #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveMarqueeItem(idx, -1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                    title="Lên"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMarqueeItem(idx, 1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                    title="Xuống"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMarqueeItem(idx)}
                    className="p-1 text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                    title="Xóa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <TriLangField
                label="Nội dung"
                values={{
                  VN: draft.i18n.VN.marquee[idx] || '',
                  EN: draft.i18n.EN.marquee[idx] || '',
                  CN: draft.i18n.CN.marquee[idx] || '',
                }}
                onChange={(l, v) => updateMarqueeItem(idx, l, v)}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addMarqueeItem}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm cụm chữ chạy</span>
          </button>
        </div>
      </CollapsibleCard>

      {/* 3. BRAND STORY */}
      <CollapsibleCard title="3. Câu chuyện thương hiệu (4 thẻ đầu)">
        <TriLangField
          label="Eyebrow"
          values={getTri('story', 'eyebrow')}
          onChange={(l, v) => setI18n('story', 'eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề phần Trắng"
          values={getTri('story', 'headingWhite')}
          onChange={(l, v) => setI18n('story', 'headingWhite', l, v)}
        />
        <TriLangField
          label="Tiêu đề phần Đỏ"
          values={getTri('story', 'headingRed')}
          onChange={(l, v) => setI18n('story', 'headingRed', l, v)}
        />
        <TriLangField
          label="Mô tả ngắn"
          multiline
          showMarkupHint
          values={getTri('story', 'description')}
          onChange={(l, v) => setI18n('story', 'description', l, v)}
        />
        <TriLangField
          label="Thẻ đỏ – Tiêu đề"
          showMarkupHint
          values={getTri('story', 'menuCardTitle')}
          onChange={(l, v) => setI18n('story', 'menuCardTitle', l, v)}
        />
        <TriLangField
          label="Thẻ đỏ – Mô tả"
          multiline
          values={getTri('story', 'menuCardDesc')}
          onChange={(l, v) => setI18n('story', 'menuCardDesc', l, v)}
        />
        <div className="grid grid-cols-1 gap-3 pt-2">
          <ImageSlot
            label="Ảnh món ăn #1"
            url={draft.media.storyCard1}
            alt={draft.mediaAlts.storyCard1}
            defaultUrl={MEDIA_ASSETS.spicyNoodles}
            onChangeUrl={(u) => setMedia('storyCard1', u)}
            onChangeAlt={(a) => setAlt('storyCard1', a)}
            onNotify={onNotify}
            serverStorageWritable={serverStorageWritable}
          />
          <ImageSlot
            label="Ảnh món ăn #2"
            url={draft.media.storyCard2}
            alt={draft.mediaAlts.storyCard2}
            defaultUrl={MEDIA_ASSETS.braisedSeafood}
            onChangeUrl={(u) => setMedia('storyCard2', u)}
            onChangeAlt={(a) => setAlt('storyCard2', a)}
            onNotify={onNotify}
            serverStorageWritable={serverStorageWritable}
          />
          <ImageSlot
            label="Ảnh món ăn #3"
            url={draft.media.storyCard3}
            alt={draft.mediaAlts.storyCard3}
            defaultUrl={MEDIA_ASSETS.crispyChicken}
            onChangeUrl={(u) => setMedia('storyCard3', u)}
            onChangeAlt={(a) => setAlt('storyCard3', a)}
            onNotify={onNotify}
            serverStorageWritable={serverStorageWritable}
          />
        </div>
      </CollapsibleCard>

      {/* 4. SIGNATURE BIA TUYẾT */}
      <CollapsibleCard title="4. Tuyệt tác Bia Tuyết (-2°C)">
        <ImageSlot
          label="Ảnh hai ly Bia Tuyết"
          url={draft.media.signatureMugs}
          alt={draft.mediaAlts.signatureMugs}
          defaultUrl={MEDIA_ASSETS.signatureMugs}
          onChangeUrl={(u) => setMedia('signatureMugs', u)}
          onChangeAlt={(a) => setAlt('signatureMugs', a)}
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Tiêu đề dòng 1"
          values={getTri('signature', 'headingTop')}
          onChange={(l, v) => setI18n('signature', 'headingTop', l, v)}
        />
        <TriLangField
          label="Tiêu đề dòng 2 (Trắng)"
          values={getTri('signature', 'headingBottomWhite')}
          onChange={(l, v) => setI18n('signature', 'headingBottomWhite', l, v)}
        />
        <TriLangField
          label="Tiêu đề dòng 2 (Đỏ)"
          values={getTri('signature', 'headingBottomRed')}
          onChange={(l, v) => setI18n('signature', 'headingBottomRed', l, v)}
        />
        <TriLangField
          label="Tiêu đề trong Banner"
          multiline
          showMarkupHint
          values={getTri('signature', 'title')}
          onChange={(l, v) => setI18n('signature', 'title', l, v)}
        />
        <TriLangField
          label="Mô tả Bia Tuyết"
          multiline
          showMarkupHint
          values={getTri('signature', 'description')}
          onChange={(l, v) => setI18n('signature', 'description', l, v)}
        />
      </CollapsibleCard>

      {/* 5. TRẢI NGHIỆM HALMAEK */}
      <CollapsibleCard title="5. Trải nghiệm Halmaek (Bento 4 thẻ)">
        <TriLangField
          label="Eyebrow"
          values={getTri('experience', 'eyebrow')}
          onChange={(l, v) => setI18n('experience', 'eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề Đen"
          values={getTri('experience', 'headingDark')}
          onChange={(l, v) => setI18n('experience', 'headingDark', l, v)}
        />
        <TriLangField
          label="Tiêu đề Trắng"
          values={getTri('experience', 'headingWhite')}
          onChange={(l, v) => setI18n('experience', 'headingWhite', l, v)}
        />
        <TriLangField
          label="Thẻ 1 – Tiêu đề"
          values={getTri('experience', 'card1Title')}
          onChange={(l, v) => setI18n('experience', 'card1Title', l, v)}
        />
        <TriLangField
          label="Thẻ 1 – Mô tả"
          values={getTri('experience', 'card1Desc')}
          onChange={(l, v) => setI18n('experience', 'card1Desc', l, v)}
        />
        <ImageSlot
          label="Ảnh Thẻ 1 (Trái lớn)"
          url={draft.media.expCard1}
          alt={draft.mediaAlts.expCard1}
          defaultUrl={MEDIA_ASSETS.heroBg}
          onChangeUrl={(u) => setMedia('expCard1', u)}
          onChangeAlt={(a) => setAlt('expCard1', a)}
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Thẻ 2 – Tiêu đề (Menu Halmaek)"
          values={getTri('experience', 'card2Title')}
          onChange={(l, v) => setI18n('experience', 'card2Title', l, v)}
        />
        <ImageSlot
          label="Ảnh Thẻ 2"
          url={draft.media.expCard2}
          alt={draft.mediaAlts.expCard2}
          defaultUrl={MEDIA_ASSETS.spicyNoodles}
          onChangeUrl={(u) => setMedia('expCard2', u)}
          onChangeAlt={(a) => setAlt('expCard2', a)}
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Thẻ 3 – Tiêu đề (Nguyên liệu)"
          values={getTri('experience', 'card3Title')}
          onChange={(l, v) => setI18n('experience', 'card3Title', l, v)}
        />
        <ImageSlot
          label="Ảnh Thẻ 3"
          url={draft.media.expCard3}
          alt={draft.mediaAlts.expCard3}
          defaultUrl={MEDIA_ASSETS.crispyChicken}
          onChangeUrl={(u) => setMedia('expCard3', u)}
          onChangeAlt={(a) => setAlt('expCard3', a)}
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Thẻ 4 – Tiêu đề (Không gian)"
          values={getTri('experience', 'card4Title')}
          onChange={(l, v) => setI18n('experience', 'card4Title', l, v)}
        />
        <TriLangField
          label="Thẻ 4 – Mô tả"
          values={getTri('experience', 'card4Desc')}
          onChange={(l, v) => setI18n('experience', 'card4Desc', l, v)}
        />
        <ImageSlot
          label="Ảnh Thẻ 4 (Không gian rộng)"
          url={draft.media.expCard4}
          alt={draft.mediaAlts.expCard4}
          defaultUrl={MEDIA_ASSETS.pubInterior}
          onChangeUrl={(u) => setMedia('expCard4', u)}
          onChangeAlt={(a) => setAlt('expCard4', a)}
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
      </CollapsibleCard>

      {/* 6. TESTIMONIALS */}
      <CollapsibleCard title="6. Đánh giá khách hàng">
        <TriLangField
          label="Mô tả mục đánh giá"
          multiline
          values={getTri('testimonials', 'description')}
          onChange={(l, v) => setI18n('testimonials', 'description', l, v)}
        />
        <div className="space-y-3">
          {draft.testimonials.map((item, idx) => (
            <div
              key={item.id}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Đánh giá #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      testimonials: prev.testimonials.filter((tItem) => tItem.id !== item.id),
                    }))
                  }
                  className="text-xs text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                >
                  Xóa
                </button>
              </div>
              <ImageSlot
                label="Ảnh đại diện khách hàng"
                url={item.avatar}
                defaultUrl={MEDIA_ASSETS.heroBg}
                onChangeUrl={(u) =>
                  updateDraft((prev) => ({
                    ...prev,
                    testimonials: prev.testimonials.map((tItem) =>
                      tItem.id === item.id ? { ...tItem, avatar: u } : tItem
                    ),
                  }))
                }
                onNotify={onNotify}
                serverStorageWritable={serverStorageWritable}
              />
              <TriLangField
                label="Tên hiển thị"
                values={item.author}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    testimonials: prev.testimonials.map((tItem) =>
                      tItem.id === item.id
                        ? { ...tItem, author: { ...tItem.author, [l]: v } }
                        : tItem
                    ),
                  }))
                }
              />
              <TriLangField
                label="Nội dung đánh giá"
                multiline
                values={item.quote}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    testimonials: prev.testimonials.map((tItem) =>
                      tItem.id === item.id
                        ? { ...tItem, quote: { ...tItem.quote, [l]: v } }
                        : tItem
                    ),
                  }))
                }
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateDraft((prev) => ({
                ...prev,
                testimonials: [
                  ...prev.testimonials,
                  {
                    id: `test-${Date.now()}`,
                    avatar: MEDIA_ASSETS.heroBg,
                    author: { VN: 'Khách hàng mới', EN: 'Guest at Halmaek', CN: 'Halmaek 食客' },
                    role: { VN: 'Khách hàng', EN: 'Customer', CN: '顾客评价' },
                    quote: {
                      VN: '"Bia tuyết rất ngon và mát lạnh!"',
                      EN: '"The ice beer is crisp and refreshing!"',
                      CN: '“雪花冰啤非常爽口！”',
                    },
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm đánh giá</span>
          </button>
        </div>
      </CollapsibleCard>

      {/* 7. CTA BANNER */}
      <CollapsibleCard title="7. Banner Kêu gọi hành động (CTA)">
        <TriLangField
          label="Eyebrow"
          values={getTri('cta', 'eyebrow')}
          onChange={(l, v) => setI18n('cta', 'eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề CTA"
          values={getTri('cta', 'heading')}
          onChange={(l, v) => setI18n('cta', 'heading', l, v)}
        />
        <TriLangField
          label="Mô tả CTA"
          multiline
          showMarkupHint
          values={getTri('cta', 'description')}
          onChange={(l, v) => setI18n('cta', 'description', l, v)}
        />
      </CollapsibleCard>

      {/* 8. NEWS & STORIES */}
      <CollapsibleCard title="8. Tin tức & Câu chuyện">
        <div className="space-y-4">
          {draft.news.map((story, idx) => (
            <div
              key={story.id}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Bài viết #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      news: prev.news.filter((n) => n.id !== story.id),
                    }))
                  }
                  className="text-xs text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                >
                  Xóa bài
                </button>
              </div>
              <ImageSlot
                label="Ảnh bìa bài viết"
                url={story.image}
                defaultUrl={MEDIA_ASSETS.spicyNoodles}
                onChangeUrl={(u) =>
                  updateDraft((prev) => ({
                    ...prev,
                    news: prev.news.map((n) => (n.id === story.id ? { ...n, image: u } : n)),
                  }))
                }
                onNotify={onNotify}
                serverStorageWritable={serverStorageWritable}
              />
              <TriLangField
                label="Tiêu đề bài viết"
                values={story.titles}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    news: prev.news.map((n) =>
                      n.id === story.id ? { ...n, titles: { ...n.titles, [l]: v } } : n
                    ),
                  }))
                }
              />
              <TriLangField
                label="Tóm tắt ngắn"
                values={story.excerpts}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    news: prev.news.map((n) =>
                      n.id === story.id ? { ...n, excerpts: { ...n.excerpts, [l]: v } } : n
                    ),
                  }))
                }
              />
              <TriLangField
                label="Nội dung chi tiết (Xuống dòng để tách đoạn)"
                multiline
                showMarkupHint
                values={{
                  VN: story.bodies.VN.join('\n\n'),
                  EN: story.bodies.EN.join('\n\n'),
                  CN: story.bodies.CN.join('\n\n'),
                }}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    news: prev.news.map((n) =>
                      n.id === story.id
                        ? { ...n, bodies: { ...n.bodies, [l]: v.split(/\n{2,}/) } }
                        : n
                    ),
                  }))
                }
              />
              <div>
                <label className="block text-[10px] font-semibold text-[#8E8E8E] mb-1">
                  Liên kết ngoài (tuỳ chọn – để trống để mở hộp thoại đọc bài tại chỗ)
                </label>
                <input
                  type="url"
                  value={story.link || ''}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      news: prev.news.map((n) =>
                        n.id === story.id ? { ...n, link: e.target.value } : n
                      ),
                    }))
                  }
                  placeholder="https://..."
                  className="w-full bg-[#121212] border border-white/15 rounded-[5px] px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateDraft((prev) => ({
                ...prev,
                news: [
                  ...prev.news,
                  {
                    id: `story-${Date.now()}`,
                    image: MEDIA_ASSETS.pubInterior,
                    objectPos: 'center center',
                    date: new Date().toLocaleDateString('vi-VN'),
                    titles: {
                      VN: 'CÂU CHUYỆN MỚI TẠI HALMAEK',
                      EN: 'NEW STORY AT HALMAEK',
                      CN: 'HALMAEK 最新故事',
                    },
                    excerpts: {
                      VN: 'Mô tả ngắn về bài viết mới.',
                      EN: 'Short story excerpt.',
                      CN: '文章简介。',
                    },
                    bodies: {
                      VN: ['Nội dung chi tiết bài viết.'],
                      EN: ['Full story details.'],
                      CN: ['文章详细内容。'],
                    },
                    link: '',
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm bài viết mới</span>
          </button>
        </div>
      </CollapsibleCard>

      {/* 9. PARTNERS / AWARDS */}
      <CollapsibleCard title="9. Đối tác & Giải thưởng">
        <TriLangField
          label="Mô tả đối tác"
          multiline
          values={getTri('partners', 'description')}
          onChange={(l, v) => setI18n('partners', 'description', l, v)}
        />
        <div className="space-y-3">
          {draft.awards.map((award, idx) => (
            <div
              key={award.id}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Huy hiệu #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      awards: prev.awards.filter((a) => a.id !== award.id),
                    }))
                  }
                  className="text-xs text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                >
                  Xóa
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={award.year}
                  placeholder="Năm (VD: 2020-2026)"
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      awards: prev.awards.map((a) =>
                        a.id === award.id ? { ...a, year: e.target.value } : a
                      ),
                    }))
                  }
                  className="bg-[#121212] border border-white/15 rounded-[5px] px-3 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={award.sub}
                  placeholder="Nhãn phụ"
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      awards: prev.awards.map((a) =>
                        a.id === award.id ? { ...a, sub: e.target.value } : a
                      ),
                    }))
                  }
                  className="bg-[#121212] border border-white/15 rounded-[5px] px-3 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={award.label}
                  placeholder="Tên giải thưởng"
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      awards: prev.awards.map((a) =>
                        a.id === award.id ? { ...a, label: e.target.value } : a
                      ),
                    }))
                  }
                  className="bg-[#121212] border border-white/15 rounded-[5px] px-3 py-1.5 text-xs text-white"
                />
              </div>
              <ImageSlot
                label="Ảnh huy hiệu riêng (tuỳ chọn)"
                url={award.image || ''}
                defaultUrl=""
                onChangeUrl={(u) =>
                  updateDraft((prev) => ({
                    ...prev,
                    awards: prev.awards.map((a) =>
                      a.id === award.id ? { ...a, image: u } : a
                    ),
                  }))
                }
                onNotify={onNotify}
                serverStorageWritable={serverStorageWritable}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateDraft((prev) => ({
                ...prev,
                awards: [
                  ...prev.awards,
                  {
                    id: `award-${Date.now()}`,
                    year: '2026',
                    sub: 'BRAND AWARD',
                    label: 'Giải thưởng Thương hiệu',
                    tone: 'crimson',
                    image: '',
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm giải thưởng</span>
          </button>
        </div>
      </CollapsibleCard>

      {/* 10. NEWSLETTER & FOOTER */}
      <CollapsibleCard title="10. Newsletter & Chân trang (Footer)">
        <TriLangField
          label="Mô tả Newsletter"
          values={getTri('newsletter', 'subtitle')}
          onChange={(l, v) => setI18n('newsletter', 'subtitle', l, v)}
        />
        <TriLangField
          label="Khẩu hiệu Footer (Tagline)"
          multiline
          values={getTri('footer', 'tagline')}
          onChange={(l, v) => setI18n('footer', 'tagline', l, v)}
        />
      </CollapsibleCard>
    </div>
  );
};
