import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Language, TRANSLATIONS } from '../../i18n/translations';
import { MEDIA_ASSETS } from '../../data/brandData';
import { SiteContent } from '../../data/defaultContent';
import { CollapsibleCard, ImageSlot, TriLangField } from './AdminFields';

interface TabProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  serverStorageWritable: boolean;
}

export const AdminBrandTab: React.FC<TabProps> = ({
  draft,
  updateDraft,
  onNotify,
  serverStorageWritable,
}) => {
  type AboutTextField =
    | 'eyebrow'
    | 'headingWhite'
    | 'lead'
    | 'philosophyTitle'
    | 'philosophyDesc'
    | 'timelineTitle'
    | 'patentEyebrow'
    | 'patentHeading'
    | 'patentSub'
    | 'patentDesc'
    | 'iceLeftTitle'
    | 'iceCaption'
    | 'icePatentTitle';

  const setAboutField = (field: AboutTextField, lang: Language, val: string) => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        ...prev.i18n,
        [lang]: {
          ...prev.i18n[lang],
          aboutPage: { ...prev.i18n[lang].aboutPage, [field]: val },
        },
      },
    }));
  };

  const getAboutTri = (field: AboutTextField): Record<Language, string> => ({
    VN: draft.i18n.VN.aboutPage[field],
    EN: draft.i18n.EN.aboutPage[field],
    KR: draft.i18n.KR.aboutPage[field],
  });

  const getIceIconTri = (idx: number, field: 'label' | 'value' | 'sub'): Record<Language, string> => ({
    VN: draft.i18n.VN.aboutPage.iceIcons?.[idx]?.[field] ?? TRANSLATIONS.VN.aboutPage.iceIcons[idx][field],
    EN: draft.i18n.EN.aboutPage.iceIcons?.[idx]?.[field] ?? TRANSLATIONS.EN.aboutPage.iceIcons[idx][field],
    KR: draft.i18n.KR.aboutPage.iceIcons?.[idx]?.[field] ?? TRANSLATIONS.KR.aboutPage.iceIcons[idx][field],
  });

  const setIceIconField = (
    idx: number,
    field: 'label' | 'value' | 'sub',
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => {
      const currentList = prev.i18n[lang].aboutPage.iceIcons || [];
      const fallbackList = TRANSLATIONS[lang].aboutPage.iceIcons;
      const nextList = [0, 1, 2].map((i) => ({ ...(currentList[i] || fallbackList[i]) }));
      nextList[idx] = { ...nextList[idx], [field]: val };
      return {
        ...prev,
        i18n: {
          ...prev.i18n,
          [lang]: {
            ...prev.i18n[lang],
            aboutPage: { ...prev.i18n[lang].aboutPage, iceIcons: nextList },
          },
        },
      };
    });
  };

  const patentFeatures =
    draft.brandConfig?.patentFeatures || draft.menuConfig.patentFeatures || [];

  const milestoneCount = draft.i18n.VN.aboutPage.milestones.length;

  const updateMilestone = (
    idx: number,
    field: 'year' | 'title' | 'desc',
    lang: Language | 'ALL',
    val: string
  ) => {
    updateDraft((prev) => {
      const nextI18n = { ...prev.i18n };
      const langs: Language[] = lang === 'ALL' ? ['VN', 'EN', 'KR'] : [lang];
      for (const l of langs) {
        const list = [...nextI18n[l].aboutPage.milestones];
        list[idx] = { ...list[idx], [field]: val };
        nextI18n[l] = {
          ...nextI18n[l],
          aboutPage: { ...nextI18n[l].aboutPage, milestones: list },
        };
      }
      return { ...prev, i18n: nextI18n };
    });
  };

  const moveMilestone = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= milestoneCount) return;
    updateDraft((prev) => {
      const swap = (arr: typeof prev.i18n.VN.aboutPage.milestones) => {
        const copy = [...arr];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        return copy;
      };
      return {
        ...prev,
        i18n: {
          VN: {
            ...prev.i18n.VN,
            aboutPage: { ...prev.i18n.VN.aboutPage, milestones: swap(prev.i18n.VN.aboutPage.milestones) },
          },
          EN: {
            ...prev.i18n.EN,
            aboutPage: { ...prev.i18n.EN.aboutPage, milestones: swap(prev.i18n.EN.aboutPage.milestones) },
          },
          KR: {
            ...prev.i18n.KR,
            aboutPage: { ...prev.i18n.KR.aboutPage, milestones: swap(prev.i18n.KR.aboutPage.milestones) },
          },
        },
      };
    });
  };

  return (
    <div className="space-y-4">
      <CollapsibleCard title="1. Hero & Triết lý Thương hiệu" defaultOpen>
        <ImageSlot
          label="Ảnh Hero Thương hiệu"
          url={draft.media.brandHeroImage}
          alt={draft.mediaAlts.brandHeroImage}
          defaultUrl={MEDIA_ASSETS.heroBg}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, brandHeroImage: u } }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({
              ...prev,
              mediaAlts: { ...prev.mediaAlts, brandHeroImage: a },
            }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Eyebrow"
          values={getAboutTri('eyebrow')}
          onChange={(l, v) => setAboutField('eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề dòng 1 (Trắng — bên trên chữ vẽ tay Halmaek)"
          values={getAboutTri('headingWhite')}
          onChange={(l, v) => setAboutField('headingWhite', l, v)}
        />
        <TriLangField
          label="Đoạn mở đầu"
          multiline
          showMarkupHint
          values={getAboutTri('lead')}
          onChange={(l, v) => setAboutField('lead', l, v)}
        />
        <ImageSlot
          label="Ảnh Triết lý & Không gian"
          url={draft.media.brandPhilosophyImage}
          alt={draft.mediaAlts.brandPhilosophyImage}
          defaultUrl={MEDIA_ASSETS.pubInterior}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({
              ...prev,
              media: { ...prev.media, brandPhilosophyImage: u },
            }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({
              ...prev,
              mediaAlts: { ...prev.mediaAlts, brandPhilosophyImage: a },
            }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <ImageSlot
          label="Ảnh ly bia ở giữa mục Bia Tuyết (PNG nền trong suốt, nên dùng ảnh 1 ly đang rót)"
          url={draft.media.brandIceMug}
          alt={draft.mediaAlts.brandIceMug}
          defaultUrl={MEDIA_ASSETS.brandIceMug}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, brandIceMug: u } }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({ ...prev, mediaAlts: { ...prev.mediaAlts, brandIceMug: a } }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <ImageSlot
          label="Ảnh bằng sáng chế (PNG/JPG, tỉ lệ dọc)"
          url={draft.media.brandPatentImage || MEDIA_ASSETS.brandPatentImage}
          alt={draft.mediaAlts.brandPatentImage || ''}
          defaultUrl={MEDIA_ASSETS.brandPatentImage}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, brandPatentImage: u } }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({
              ...prev,
              mediaAlts: { ...prev.mediaAlts, brandPatentImage: a },
            }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Tiêu đề cột trái mục Bia Tuyết"
          multiline
          values={getAboutTri('iceLeftTitle')}
          onChange={(l, v) => setAboutField('iceLeftTitle', l, v)}
        />
        <TriLangField
          label="Chú thích đáy cột trái mục Bia Tuyết"
          values={getAboutTri('iceCaption')}
          onChange={(l, v) => setAboutField('iceCaption', l, v)}
        />
        <TriLangField
          label="Tiêu đề cột phải (Bằng sáng chế) mục Bia Tuyết"
          multiline
          values={getAboutTri('icePatentTitle')}
          onChange={(l, v) => setAboutField('icePatentTitle', l, v)}
        />
        <TriLangField
          label="Tiêu đề Triết lý"
          values={getAboutTri('philosophyTitle')}
          onChange={(l, v) => setAboutField('philosophyTitle', l, v)}
        />
        <TriLangField
          label="Mô tả Triết lý"
          multiline
          showMarkupHint
          values={getAboutTri('philosophyDesc')}
          onChange={(l, v) => setAboutField('philosophyDesc', l, v)}
        />
      </CollapsibleCard>

      <CollapsibleCard title="3 icon Bia Tuyết">
        {[
          { idx: 0, title: 'Icon 1 — Nhiệt độ (Nhiệt kế + Bông tuyết)' },
          { idx: 1, title: 'Icon 2 — Thời gian (Đồng hồ)' },
          { idx: 2, title: 'Icon 3 — Ly thủy tinh (Ly bia phủ tuyết)' },
        ].map((item) => (
          <div
            key={item.idx}
            className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-3"
          >
            <p className="text-xs font-bold text-[#E60012]">{item.title}</p>
            <TriLangField
              label="Giá trị nổi bật (VD: -2°C, 48H, Cấp đông)"
              values={getIceIconTri(item.idx, 'value')}
              onChange={(l, v) => setIceIconField(item.idx, 'value', l, v)}
            />
            <TriLangField
              label="Nhãn (Label)"
              values={getIceIconTri(item.idx, 'label')}
              onChange={(l, v) => setIceIconField(item.idx, 'label', l, v)}
            />
            <TriLangField
              label="Dòng mô tả phụ (Sub-line)"
              values={getIceIconTri(item.idx, 'sub')}
              onChange={(l, v) => setIceIconField(item.idx, 'sub', l, v)}
            />
          </div>
        ))}
      </CollapsibleCard>

      <CollapsibleCard title="2. Các cột mốc Lịch sử (Timeline)">
        <div className="space-y-3">
          {draft.i18n.VN.aboutPage.milestones.map((m, idx) => (
            <div
              key={idx}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Cột mốc #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveMilestone(idx, -1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMilestone(idx, 1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {milestoneCount > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          i18n: {
                            VN: {
                              ...prev.i18n.VN,
                              aboutPage: {
                                ...prev.i18n.VN.aboutPage,
                                milestones: prev.i18n.VN.aboutPage.milestones.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            },
                            EN: {
                              ...prev.i18n.EN,
                              aboutPage: {
                                ...prev.i18n.EN.aboutPage,
                                milestones: prev.i18n.EN.aboutPage.milestones.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            },
                            KR: {
                              ...prev.i18n.KR,
                              aboutPage: {
                                ...prev.i18n.KR.aboutPage,
                                milestones: prev.i18n.KR.aboutPage.milestones.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            },
                          },
                        }))
                      }
                      className="p-1 text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#8E8E8E] mb-1">Năm</label>
                <input
                  type="text"
                  value={m.year}
                  onChange={(e) => updateMilestone(idx, 'year', 'ALL', e.target.value)}
                  className="w-36 bg-[#121212] border border-white/15 rounded-[5px] px-3 py-1.5 text-xs text-white tabular-nums"
                />
              </div>

              <TriLangField
                label="Tiêu đề cột mốc"
                values={{
                  VN: draft.i18n.VN.aboutPage.milestones[idx]?.title || '',
                  EN: draft.i18n.EN.aboutPage.milestones[idx]?.title || '',
                  KR: draft.i18n.KR.aboutPage.milestones[idx]?.title || '',
                }}
                onChange={(l, v) => updateMilestone(idx, 'title', l, v)}
              />
              <TriLangField
                label="Mô tả cột mốc"
                multiline
                values={{
                  VN: draft.i18n.VN.aboutPage.milestones[idx]?.desc || '',
                  EN: draft.i18n.EN.aboutPage.milestones[idx]?.desc || '',
                  KR: draft.i18n.KR.aboutPage.milestones[idx]?.desc || '',
                }}
                onChange={(l, v) => updateMilestone(idx, 'desc', l, v)}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateDraft((prev) => ({
                ...prev,
                i18n: {
                  VN: {
                    ...prev.i18n.VN,
                    aboutPage: {
                      ...prev.i18n.VN.aboutPage,
                      milestones: [
                        ...prev.i18n.VN.aboutPage.milestones,
                        { year: '2026', title: 'Cột mốc mới', desc: 'Mô tả cột mốc mới.' },
                      ],
                    },
                  },
                  EN: {
                    ...prev.i18n.EN,
                    aboutPage: {
                      ...prev.i18n.EN.aboutPage,
                      milestones: [
                        ...prev.i18n.EN.aboutPage.milestones,
                        { year: '2026', title: 'New Milestone', desc: 'Milestone description.' },
                      ],
                    },
                  },
                  KR: {
                    ...prev.i18n.KR,
                    aboutPage: {
                      ...prev.i18n.KR.aboutPage,
                      milestones: [
                        ...prev.i18n.KR.aboutPage.milestones,
                        { year: '2026', title: '새 이정표', desc: '이정표 설명입니다.' },
                      ],
                    },
                  },
                },
              }))
            }
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm cột mốc</span>
          </button>
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="3. Công nghệ ủ lạnh độc quyền (4 thẻ tính năng)">
        <TriLangField
          label="Eyebrow"
          values={getAboutTri('patentEyebrow')}
          onChange={(l, v) => setAboutField('patentEyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề chính"
          values={getAboutTri('patentHeading')}
          onChange={(l, v) => setAboutField('patentHeading', l, v)}
        />
        <TriLangField
          label="Phụ đề đỏ"
          values={getAboutTri('patentSub')}
          onChange={(l, v) => setAboutField('patentSub', l, v)}
        />
        <TriLangField
          label="Mô tả chi tiết"
          multiline
          showMarkupHint
          values={getAboutTri('patentDesc')}
          onChange={(l, v) => setAboutField('patentDesc', l, v)}
        />
        <div className="space-y-3 pt-2">
          {patentFeatures.map((pat, idx) => (
            <div
              key={pat.id}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-3.5 space-y-3"
            >
              <span className="text-xs font-bold text-[#E60012]">Tính năng #{idx + 1}</span>
              <ImageSlot
                label="Ảnh minh họa"
                url={pat.image}
                defaultUrl={MEDIA_ASSETS.signatureMugs}
                onChangeUrl={(u) =>
                  updateDraft((prev) => {
                    const base = prev.brandConfig?.patentFeatures || prev.menuConfig.patentFeatures;
                    const updated = base.map((p) => (p.id === pat.id ? { ...p, image: u } : p));
                    return {
                      ...prev,
                      brandConfig: { patentFeatures: updated },
                    };
                  })
                }
                onNotify={onNotify}
                serverStorageWritable={serverStorageWritable}
              />
              <TriLangField
                label="Tiêu đề thẻ"
                values={pat.title}
                onChange={(l, v) =>
                  updateDraft((prev) => {
                    const base = prev.brandConfig?.patentFeatures || prev.menuConfig.patentFeatures;
                    const updated = base.map((p) =>
                      p.id === pat.id ? { ...p, title: { ...p.title, [l]: v } } : p
                    );
                    return {
                      ...prev,
                      brandConfig: { patentFeatures: updated },
                    };
                  })
                }
              />
            </div>
          ))}
        </div>
      </CollapsibleCard>
    </div>
  );
};

export const AdminSettingsTab: React.FC<TabProps> = ({
  draft,
  updateDraft,
  onNotify,
  serverStorageWritable,
}) => {
  const setSetting = <K extends keyof SiteContent['settings']>(
    key: K,
    val: SiteContent['settings'][K]
  ) => {
    updateDraft((prev) => ({ ...prev, settings: { ...prev.settings, [key]: val } }));
  };

  return (
    <div className="space-y-4">
      <CollapsibleCard title="1. Logo & Favicon" defaultOpen>
        <ImageSlot
          label="Logo Header (bản màu, đặt trên nền trắng)"
          url={draft.media.logo}
          alt={draft.mediaAlts.logo}
          defaultUrl={MEDIA_ASSETS.logo}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, logo: u } }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({ ...prev, mediaAlts: { ...prev.mediaAlts, logo: a } }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <ImageSlot
          label="Logo Footer & màn hình tải trang (bản chữ trắng, nền trong suốt)"
          url={draft.media.logoFooter}
          alt={draft.mediaAlts.logoFooter}
          defaultUrl={MEDIA_ASSETS.logoFooter}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, logoFooter: u } }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({ ...prev, mediaAlts: { ...prev.mediaAlts, logoFooter: a } }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <ImageSlot
          label="Favicon trình duyệt"
          url={draft.media.favicon}
          defaultUrl={MEDIA_ASSETS.logo}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, favicon: u } }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
      </CollapsibleCard>

      <CollapsibleCard title="2. Thông tin liên hệ & Mạng xã hội" defaultOpen>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">Hotline 1</label>
            <input
              type="text"
              value={draft.settings.hotline1}
              onChange={(e) => setSetting('hotline1', e.target.value)}
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">Hotline 2</label>
            <input
              type="text"
              value={draft.settings.hotline2}
              onChange={(e) => setSetting('hotline2', e.target.value)}
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">Email</label>
            <input
              type="email"
              value={draft.settings.email}
              onChange={(e) => setSetting('email', e.target.value)}
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
              Liên kết Google Maps
            </label>
            <input
              type="url"
              value={draft.settings.mapsUrl}
              onChange={(e) => setSetting('mapsUrl', e.target.value)}
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <TriLangField
          label="Địa chỉ cửa hàng"
          values={{
            VN: draft.i18n.VN.footer.addressValue,
            EN: draft.i18n.EN.footer.addressValue,
            KR: draft.i18n.KR.footer.addressValue,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  footer: { ...prev.i18n[l].footer, addressValue: v },
                },
              },
            }))
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            { key: 'facebookUrl' as const, label: 'Facebook URL' },
            { key: 'instagramUrl' as const, label: 'Instagram URL' },
            { key: 'tiktokUrl' as const, label: 'TikTok URL' },
            { key: 'youtubeUrl' as const, label: 'YouTube URL' },
            { key: 'zaloUrl' as const, label: 'Zalo URL / tel:' },
          ].map((item) => (
            <div key={item.key}>
              <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
                {item.label}
              </label>
              <input
                type="text"
                value={draft.settings[item.key]}
                onChange={(e) => setSetting(item.key, e.target.value)}
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div>
            <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
              Hành động nút "Đặt bàn"
            </label>
            <select
              value={draft.settings.bookingTarget}
              onChange={(e) =>
                setSetting(
                  'bookingTarget',
                  e.target.value as 'modal' | 'tel' | 'zalo' | 'link'
                )
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
            >
              <option value="modal">Mở Trang Đặt bàn (/dat-ban) (Mặc định)</option>
              <option value="tel">Gọi Hotline (tel:)</option>
              <option value="zalo">Mở Zalo</option>
              <option value="link">Mở liên kết tuỳ chỉnh</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
              Liên kết đặt bàn tuỳ chỉnh (nếu chọn Link)
            </label>
            <input
              type="text"
              value={draft.settings.bookingCustomUrl}
              onChange={(e) => setSetting('bookingCustomUrl', e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <TriLangField
          label="Dòng bản quyền (Copyright)"
          values={{
            VN: draft.i18n.VN.footer.copyright,
            EN: draft.i18n.EN.footer.copyright,
            KR: draft.i18n.KR.footer.copyright,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  footer: { ...prev.i18n[l].footer, copyright: v },
                },
              },
            }))
          }
        />

        <TriLangField
          label="Chữ mờ trang trí lớn cuối Footer (Watermark)"
          values={{
            VN: draft.i18n.VN.footer.watermark || 'SINCE 1982',
            EN: draft.i18n.EN.footer.watermark || 'SINCE 1982',
            KR: draft.i18n.KR.footer.watermark || 'SINCE 1982',
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  footer: { ...prev.i18n[l].footer, watermark: v },
                },
              },
            }))
          }
        />
      </CollapsibleCard>

      <CollapsibleCard title="2b. Video Bia Tuyết (nút “Xem Video Bia Tuyết” ở trang chủ)" defaultOpen>
        <div>
          <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
            Link video (Vimeo, YouTube hoặc file .mp4)
          </label>
          <input
            type="text"
            value={draft.settings.signatureVideoUrl || ''}
            onChange={(e) => setSetting('signatureVideoUrl', e.target.value)}
            placeholder="https://player.vimeo.com/video/..."
            className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
          />
          <p className="mt-1 text-[11px] text-[#9A9A9A]">
            Dán link trang Vimeo/YouTube thông thường cũng được, hệ thống tự chuyển sang dạng nhúng.
          </p>
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="3. Popup khuyến mãi (Entrance Popup)">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
          <input
            type="checkbox"
            checked={draft.settings.popupEnabled}
            onChange={(e) => setSetting('popupEnabled', e.target.checked)}
            className="accent-[#E60012]"
          />
          <span>Bật Popup quảng bá Bia Tuyết</span>
        </label>

        <ImageSlot
          label="Ảnh Popup"
          url={draft.media.popupImage}
          defaultUrl={MEDIA_ASSETS.signatureMugs}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, popupImage: u } }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />

        <div>
          <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
            Liên kết khi bấm nút Popup (để trống = mở form đặt bàn)
          </label>
          <input
            type="text"
            value={draft.settings.popupLink}
            onChange={(e) => setSetting('popupLink', e.target.value)}
            placeholder="https://..."
            className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
          />
        </div>

        <TriLangField
          label="Tiêu đề Popup"
          values={{
            VN: draft.i18n.VN.popup.title,
            EN: draft.i18n.EN.popup.title,
            KR: draft.i18n.KR.popup.title,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: { ...prev.i18n[l], popup: { ...prev.i18n[l].popup, title: v } },
              },
            }))
          }
        />
      </CollapsibleCard>

      <CollapsibleCard title="4. Cài đặt SEO & Thẻ OpenGraph theo trang / ngôn ngữ">
        {(['VN', 'EN', 'KR'] as Language[]).map((lang) => (
          <div
            key={lang}
            className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-3.5 space-y-2.5"
          >
            <h4 className="text-xs font-bold text-[#E60012]">Ngôn ngữ: {lang}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">
                  Title Trang chủ
                </label>
                <input
                  type="text"
                  value={draft.settings.seo[lang].homeTitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        seo: {
                          ...prev.settings.seo,
                          [lang]: { ...prev.settings.seo[lang], homeTitle: e.target.value },
                        },
                      },
                    }))
                  }
                  className="w-full bg-[#121212] border border-white/15 rounded-[5px] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">
                  Description Trang chủ
                </label>
                <input
                  type="text"
                  value={draft.settings.seo[lang].homeDesc}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        seo: {
                          ...prev.settings.seo,
                          [lang]: { ...prev.settings.seo[lang], homeDesc: e.target.value },
                        },
                      },
                    }))
                  }
                  className="w-full bg-[#121212] border border-white/15 rounded-[5px] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">Title Menu</label>
                <input
                  type="text"
                  value={draft.settings.seo[lang].menuTitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        seo: {
                          ...prev.settings.seo,
                          [lang]: { ...prev.settings.seo[lang], menuTitle: e.target.value },
                        },
                      },
                    }))
                  }
                  className="w-full bg-[#121212] border border-white/15 rounded-[5px] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">
                  Title Thương hiệu
                </label>
                <input
                  type="text"
                  value={draft.settings.seo[lang].brandTitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        seo: {
                          ...prev.settings.seo,
                          [lang]: { ...prev.settings.seo[lang], brandTitle: e.target.value },
                        },
                      },
                    }))
                  }
                  className="w-full bg-[#121212] border border-white/15 rounded-[5px] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <ImageSlot
              label={`Ảnh chia sẻ OpenGraph (${lang})`}
              url={draft.settings.seo[lang].ogImage}
              defaultUrl={MEDIA_ASSETS.heroBg}
              onChangeUrl={(u) =>
                updateDraft((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    seo: {
                      ...prev.settings.seo,
                      [lang]: { ...prev.settings.seo[lang], ogImage: u },
                    },
                  },
                }))
              }
              onNotify={onNotify}
              serverStorageWritable={serverStorageWritable}
            />
          </div>
        ))}
      </CollapsibleCard>

      <CollapsibleCard title="5. Cài đặt Đặt bàn (/dat-ban) & Thông báo" defaultOpen>
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.booking.enabled}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: { ...prev.booking, enabled: e.target.checked },
                }))
              }
              className="accent-[#E60012]"
            />
            <span>Bật đặt bàn trực tuyến trên trang /dat-ban</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.booking.emailRequired !== false}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: { ...prev.booking, emailRequired: e.target.checked },
                }))
              }
              className="accent-[#E60012]"
            />
            <span>Email bắt buộc khi đặt bàn</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
              Thời lượng ngồi bàn (phút)
            </label>
            <input
              type="number"
              min={30}
              max={480}
              value={draft.booking.durationMinutes}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    durationMinutes: Math.max(30, Math.min(480, Number(e.target.value) || 120)),
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
              Đặt trước tối thiểu (phút)
            </label>
            <input
              type="number"
              min={0}
              max={1440}
              value={draft.booking.minNoticeMinutes}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    minNoticeMinutes: Math.max(0, Math.min(1440, Number(e.target.value) || 0)),
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
              Hủy miễn phí trước (phút)
            </label>
            <input
              type="number"
              min={0}
              max={1440}
              value={draft.booking.cancelBeforeMinutes ?? 180}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    cancelBeforeMinutes: Math.max(
                      0,
                      Math.min(1440, Number(e.target.value) || 0)
                    ),
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
              Giữ bàn (phút)
            </label>
            <input
              type="number"
              min={5}
              max={120}
              value={draft.booking.holdMinutes ?? 15}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    holdMinutes: Math.max(5, Math.min(120, Number(e.target.value) || 15)),
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
              Tối đa số bàn / đơn
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={draft.booking.maxTablesPerBooking}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    maxTablesPerBooking: Math.max(1, Math.min(20, Number(e.target.value) || 6)),
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">Giờ mở cửa</label>
            <input
              type="time"
              value={draft.booking.openingHours.open}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    openingHours: { ...prev.booking.openingHours, open: e.target.value },
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">Giờ đóng cửa</label>
            <input
              type="time"
              value={draft.booking.openingHours.close}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  booking: {
                    ...prev.booking,
                    openingHours: { ...prev.booking.openingHours, close: e.target.value },
                  },
                }))
              }
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
              Số hotline chính (Đặt bàn)
            </label>
            <input
              type="text"
              value={draft.settings.hotline1}
              onChange={(e) => setSetting('hotline1', e.target.value)}
              className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
            />
          </div>
        </div>

        <TriLangField
          label="Thông báo khi đặt bàn thành công"
          values={draft.booking.successMessage}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              booking: {
                ...prev.booking,
                successMessage: { ...prev.booking.successMessage, [l]: v },
              },
            }))
          }
        />

        <TriLangField
          label="Thông báo khi tạm khóa đặt bàn trực tuyến"
          values={draft.booking.disabledMessage}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              booking: {
                ...prev.booking,
                disabledMessage: { ...prev.booking.disabledMessage, [l]: v },
              },
            }))
          }
        />

        {/* Email Confirmation Templates */}
        <div className="pt-3 border-t border-white/10 space-y-3">
          <p className="text-xs font-bold text-white">
            Mẫu Email xác nhận gửi cho khách (VN / EN / KR)
          </p>
          <TriLangField
            label="Lời chào đầu email"
            values={{
              VN: draft.booking.emailTemplates?.VN?.greeting || '',
              EN: draft.booking.emailTemplates?.EN?.greeting || '',
              KR: draft.booking.emailTemplates?.KR?.greeting || '',
            }}
            onChange={(l, v) =>
              updateDraft((prev) => ({
                ...prev,
                booking: {
                  ...prev.booking,
                  emailTemplates: {
                    ...prev.booking.emailTemplates,
                    [l]: { ...prev.booking.emailTemplates[l], greeting: v },
                  },
                },
              }))
            }
          />
          <TriLangField
            label="Đoạn mở đầu xác nhận bàn"
            multiline
            values={{
              VN: draft.booking.emailTemplates?.VN?.intro || '',
              EN: draft.booking.emailTemplates?.EN?.intro || '',
              KR: draft.booking.emailTemplates?.KR?.intro || '',
            }}
            onChange={(l, v) =>
              updateDraft((prev) => ({
                ...prev,
                booking: {
                  ...prev.booking,
                  emailTemplates: {
                    ...prev.booking.emailTemplates,
                    [l]: { ...prev.booking.emailTemplates[l], intro: v },
                  },
                },
              }))
            }
          />
          <TriLangField
            label="Ghi chú đổi / hủy trong email"
            multiline
            values={{
              VN: draft.booking.emailTemplates?.VN?.cancelNote || '',
              EN: draft.booking.emailTemplates?.EN?.cancelNote || '',
              KR: draft.booking.emailTemplates?.KR?.cancelNote || '',
            }}
            onChange={(l, v) =>
              updateDraft((prev) => ({
                ...prev,
                booking: {
                  ...prev.booking,
                  emailTemplates: {
                    ...prev.booking.emailTemplates,
                    [l]: { ...prev.booking.emailTemplates[l], cancelNote: v },
                  },
                },
              }))
            }
          />
          <TriLangField
            label="Dòng chân email"
            values={{
              VN: draft.booking.emailTemplates?.VN?.footerNote || '',
              EN: draft.booking.emailTemplates?.EN?.footerNote || '',
              KR: draft.booking.emailTemplates?.KR?.footerNote || '',
            }}
            onChange={(l, v) =>
              updateDraft((prev) => ({
                ...prev,
                booking: {
                  ...prev.booking,
                  emailTemplates: {
                    ...prev.booking.emailTemplates,
                    [l]: { ...prev.booking.emailTemplates[l], footerNote: v },
                  },
                },
              }))
            }
          />
        </div>

        <div className="pt-2 border-t border-white/10 space-y-3">
          <p className="text-xs font-bold text-white">Kênh nhận thông báo khi có khách đặt bàn mới</p>
          <p className="text-[11px] text-[#8E8E8E]">
            Các khóa bí mật không bao giờ hiển thị ra trang công khai. Có thể cấu hình thêm bằng biến môi trường <code className="text-white">SMTP_*</code>, <code className="text-white">TELEGRAM_BOT_TOKEN</code> trên máy chủ.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
                Email nhận thông báo (SMTP)
              </label>
              <input
                type="email"
                value={draft.booking.notifications.emailTo}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      notifications: { ...prev.booking.notifications, emailTo: e.target.value },
                    },
                  }))
                }
                placeholder="admin@yeokjeonvn.com"
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
                Webhook URL (tùy chọn)
              </label>
              <input
                type="url"
                value={draft.booking.notifications.webhookUrl}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      notifications: { ...prev.booking.notifications, webhookUrl: e.target.value },
                    },
                  }))
                }
                placeholder="https://..."
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
                Telegram Bot Token (tùy chọn)
              </label>
              <input
                type="password"
                value={draft.booking.notifications.telegramBotToken}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      notifications: {
                        ...prev.booking.notifications,
                        telegramBotToken: e.target.value,
                      },
                    },
                  }))
                }
                placeholder="123456:ABC-..."
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#9A9A9A] mb-1">
                Telegram Chat ID (tùy chọn)
              </label>
              <input
                type="text"
                value={draft.booking.notifications.telegramChatId}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      notifications: {
                        ...prev.booking.notifications,
                        telegramChatId: e.target.value,
                      },
                    },
                  }))
                }
                placeholder="-100..."
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="6. Chữ hiển thị Trang Đặt bàn (/dat-ban) — VN / EN / KR">
        <TriLangField
          label="Eyebrow phía trên tiêu đề"
          values={{
            VN: draft.i18n.VN.bookingPage.eyebrow,
            EN: draft.i18n.EN.bookingPage.eyebrow,
            KR: draft.i18n.KR.bookingPage.eyebrow,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  bookingPage: { ...prev.i18n[l].bookingPage, eyebrow: v },
                },
              },
            }))
          }
        />
        <TriLangField
          label="Tiêu đề lớn (Hero Title)"
          values={{
            VN: draft.i18n.VN.bookingPage.heroTitle,
            EN: draft.i18n.EN.bookingPage.heroTitle,
            KR: draft.i18n.KR.bookingPage.heroTitle,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  bookingPage: { ...prev.i18n[l].bookingPage, heroTitle: v },
                },
              },
            }))
          }
        />
        <TriLangField
          label="Mô tả ngắn dưới tiêu đề"
          multiline
          values={{
            VN: draft.i18n.VN.bookingPage.heroSubtitle,
            EN: draft.i18n.EN.bookingPage.heroSubtitle,
            KR: draft.i18n.KR.bookingPage.heroSubtitle,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  bookingPage: { ...prev.i18n[l].bookingPage, heroSubtitle: v },
                },
              },
            }))
          }
        />
        <TriLangField
          label="Nút Gửi đặt bàn"
          values={{
            VN: draft.i18n.VN.bookingPage.form.submitBtn,
            EN: draft.i18n.EN.bookingPage.form.submitBtn,
            KR: draft.i18n.KR.bookingPage.form.submitBtn,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  bookingPage: {
                    ...prev.i18n[l].bookingPage,
                    form: { ...prev.i18n[l].bookingPage.form, submitBtn: v },
                  },
                },
              },
            }))
          }
        />
      </CollapsibleCard>
    </div>
  );
};
