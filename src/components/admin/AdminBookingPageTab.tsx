import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Language } from '../../i18n/translations';
import { SiteContent } from '../../data/defaultContent';
import { CollapsibleCard, TriLangField } from './AdminFields';

interface AdminBookingPageTabProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
}

export const AdminBookingPageTab: React.FC<AdminBookingPageTabProps> = ({
  draft,
  updateDraft,
}) => {
  const processStepCount = draft.i18n.VN.bookingPage.process.steps.length;
  const cancelItemCount = draft.i18n.VN.bookingPage.cancellation.items.length;

  const setBookingRoot = (
    field: 'eyebrow' | 'heroTitle' | 'heroSubtitle',
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        ...prev.i18n,
        [lang]: {
          ...prev.i18n[lang],
          bookingPage: { ...prev.i18n[lang].bookingPage, [field]: val },
        },
      },
    }));
  };

  const setProcessField = (
    field: 'eyebrow' | 'title' | 'subtitle' | 'note',
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        ...prev.i18n,
        [lang]: {
          ...prev.i18n[lang],
          bookingPage: {
            ...prev.i18n[lang].bookingPage,
            process: { ...prev.i18n[lang].bookingPage.process, [field]: val },
          },
        },
      },
    }));
  };

  const updateProcessStep = (
    idx: number,
    field: 'title' | 'desc',
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => {
      const list = [...prev.i18n[lang].bookingPage.process.steps];
      list[idx] = { ...list[idx], [field]: val };
      return {
        ...prev,
        i18n: {
          ...prev.i18n,
          [lang]: {
            ...prev.i18n[lang],
            bookingPage: {
              ...prev.i18n[lang].bookingPage,
              process: { ...prev.i18n[lang].bookingPage.process, steps: list },
            },
          },
        },
      };
    });
  };

  const moveProcessStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= processStepCount) return;
    updateDraft((prev) => {
      const swap = (arr: typeof prev.i18n.VN.bookingPage.process.steps) => {
        const copy = [...arr];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        return copy;
      };
      return {
        ...prev,
        i18n: {
          VN: {
            ...prev.i18n.VN,
            bookingPage: {
              ...prev.i18n.VN.bookingPage,
              process: {
                ...prev.i18n.VN.bookingPage.process,
                steps: swap(prev.i18n.VN.bookingPage.process.steps),
              },
            },
          },
          EN: {
            ...prev.i18n.EN,
            bookingPage: {
              ...prev.i18n.EN.bookingPage,
              process: {
                ...prev.i18n.EN.bookingPage.process,
                steps: swap(prev.i18n.EN.bookingPage.process.steps),
              },
            },
          },
          KR: {
            ...prev.i18n.KR,
            bookingPage: {
              ...prev.i18n.KR.bookingPage,
              process: {
                ...prev.i18n.KR.bookingPage.process,
                steps: swap(prev.i18n.KR.bookingPage.process.steps),
              },
            },
          },
        },
      };
    });
  };

  const setCancellationField = (
    field:
      | 'eyebrow'
      | 'title'
      | 'subtitle'
      | 'contactTitle'
      | 'contactDesc'
      | 'callHotlineBtn'
      | 'emailCancelBtn'
      | 'lookupLink',
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        ...prev.i18n,
        [lang]: {
          ...prev.i18n[lang],
          bookingPage: {
            ...prev.i18n[lang].bookingPage,
            cancellation: { ...prev.i18n[lang].bookingPage.cancellation, [field]: val },
          },
        },
      },
    }));
  };

  const updateCancelItem = (
    idx: number,
    field: 'title' | 'desc',
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => {
      const list = [...prev.i18n[lang].bookingPage.cancellation.items];
      list[idx] = { ...list[idx], [field]: val };
      return {
        ...prev,
        i18n: {
          ...prev.i18n,
          [lang]: {
            ...prev.i18n[lang],
            bookingPage: {
              ...prev.i18n[lang].bookingPage,
              cancellation: { ...prev.i18n[lang].bookingPage.cancellation, items: list },
            },
          },
        },
      };
    });
  };

  const moveCancelItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cancelItemCount) return;
    updateDraft((prev) => {
      const swap = (arr: typeof prev.i18n.VN.bookingPage.cancellation.items) => {
        const copy = [...arr];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        return copy;
      };
      return {
        ...prev,
        i18n: {
          VN: {
            ...prev.i18n.VN,
            bookingPage: {
              ...prev.i18n.VN.bookingPage,
              cancellation: {
                ...prev.i18n.VN.bookingPage.cancellation,
                items: swap(prev.i18n.VN.bookingPage.cancellation.items),
              },
            },
          },
          EN: {
            ...prev.i18n.EN,
            bookingPage: {
              ...prev.i18n.EN.bookingPage,
              cancellation: {
                ...prev.i18n.EN.bookingPage.cancellation,
                items: swap(prev.i18n.EN.bookingPage.cancellation.items),
              },
            },
          },
          KR: {
            ...prev.i18n.KR,
            bookingPage: {
              ...prev.i18n.KR.bookingPage,
              cancellation: {
                ...prev.i18n.KR.bookingPage.cancellation,
                items: swap(prev.i18n.KR.bookingPage.cancellation.items),
              },
            },
          },
        },
      };
    });
  };

  const setLookupField = (
    field: keyof SiteContent['i18n']['VN']['bookingPage']['lookupModal'],
    lang: Language,
    val: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      i18n: {
        ...prev.i18n,
        [lang]: {
          ...prev.i18n[lang],
          bookingPage: {
            ...prev.i18n[lang].bookingPage,
            lookupModal: { ...prev.i18n[lang].bookingPage.lookupModal, [field]: val },
          },
        },
      },
    }));
  };

  return (
    <div className="space-y-4">
      <CollapsibleCard title="1. Tiêu đề Hero & Nút Đặt bàn (/dat-ban)">
        <TriLangField
          label="Eyebrow phía trên tiêu đề"
          values={{
            VN: draft.i18n.VN.bookingPage.eyebrow,
            EN: draft.i18n.EN.bookingPage.eyebrow,
            KR: draft.i18n.KR.bookingPage.eyebrow,
          }}
          onChange={(l, v) => setBookingRoot('eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề chính"
          values={{
            VN: draft.i18n.VN.bookingPage.heroTitle,
            EN: draft.i18n.EN.bookingPage.heroTitle,
            KR: draft.i18n.KR.bookingPage.heroTitle,
          }}
          onChange={(l, v) => setBookingRoot('heroTitle', l, v)}
        />
        <TriLangField
          label="Mô tả ngắn"
          multiline
          values={{
            VN: draft.i18n.VN.bookingPage.heroSubtitle,
            EN: draft.i18n.EN.bookingPage.heroSubtitle,
            KR: draft.i18n.KR.bookingPage.heroSubtitle,
          }}
          onChange={(l, v) => setBookingRoot('heroSubtitle', l, v)}
        />
      </CollapsibleCard>

      <CollapsibleCard title="2. Quy trình Đặt bàn (Timeline các bước)" defaultOpen>
        <TriLangField
          label="Eyebrow Quy trình đặt bàn"
          values={{
            VN: draft.i18n.VN.bookingPage.process.eyebrow,
            EN: draft.i18n.EN.bookingPage.process.eyebrow,
            KR: draft.i18n.KR.bookingPage.process.eyebrow,
          }}
          onChange={(l, v) => setProcessField('eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề Quy trình đặt bàn"
          values={{
            VN: draft.i18n.VN.bookingPage.process.title,
            EN: draft.i18n.EN.bookingPage.process.title,
            KR: draft.i18n.KR.bookingPage.process.title,
          }}
          onChange={(l, v) => setProcessField('title', l, v)}
        />
        <TriLangField
          label="Mô tả phụ"
          values={{
            VN: draft.i18n.VN.bookingPage.process.subtitle,
            EN: draft.i18n.EN.bookingPage.process.subtitle,
            KR: draft.i18n.KR.bookingPage.process.subtitle,
          }}
          onChange={(l, v) => setProcessField('subtitle', l, v)}
        />

        <div className="space-y-3 pt-2">
          <p className="text-xs font-bold text-white uppercase">Danh sách các bước (01, 02...)</p>
          {draft.i18n.VN.bookingPage.process.steps.map((_, idx) => (
            <div
              key={idx}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">
                  Bước {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveProcessStep(idx, -1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                    title="Lên"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProcessStep(idx, 1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                    title="Xuống"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {processStepCount > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          i18n: {
                            VN: {
                              ...prev.i18n.VN,
                              bookingPage: {
                                ...prev.i18n.VN.bookingPage,
                                process: {
                                  ...prev.i18n.VN.bookingPage.process,
                                  steps: prev.i18n.VN.bookingPage.process.steps.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              },
                            },
                            EN: {
                              ...prev.i18n.EN,
                              bookingPage: {
                                ...prev.i18n.EN.bookingPage,
                                process: {
                                  ...prev.i18n.EN.bookingPage.process,
                                  steps: prev.i18n.EN.bookingPage.process.steps.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              },
                            },
                            KR: {
                              ...prev.i18n.KR,
                              bookingPage: {
                                ...prev.i18n.KR.bookingPage,
                                process: {
                                  ...prev.i18n.KR.bookingPage.process,
                                  steps: prev.i18n.KR.bookingPage.process.steps.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              },
                            },
                          },
                        }))
                      }
                      className="p-1 text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                      title="Xóa bước"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <TriLangField
                label="Tiêu đề bước"
                values={{
                  VN: draft.i18n.VN.bookingPage.process.steps[idx]?.title || '',
                  EN: draft.i18n.EN.bookingPage.process.steps[idx]?.title || '',
                  KR: draft.i18n.KR.bookingPage.process.steps[idx]?.title || '',
                }}
                onChange={(l, v) => updateProcessStep(idx, 'title', l, v)}
              />
              <TriLangField
                label="Mô tả bước"
                multiline
                values={{
                  VN: draft.i18n.VN.bookingPage.process.steps[idx]?.desc || '',
                  EN: draft.i18n.EN.bookingPage.process.steps[idx]?.desc || '',
                  KR: draft.i18n.KR.bookingPage.process.steps[idx]?.desc || '',
                }}
                onChange={(l, v) => updateProcessStep(idx, 'desc', l, v)}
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
                    bookingPage: {
                      ...prev.i18n.VN.bookingPage,
                      process: {
                        ...prev.i18n.VN.bookingPage.process,
                        steps: [
                          ...prev.i18n.VN.bookingPage.process.steps,
                          { title: 'Bước mới', desc: 'Mô tả bước mới.' },
                        ],
                      },
                    },
                  },
                  EN: {
                    ...prev.i18n.EN,
                    bookingPage: {
                      ...prev.i18n.EN.bookingPage,
                      process: {
                        ...prev.i18n.EN.bookingPage.process,
                        steps: [
                          ...prev.i18n.EN.bookingPage.process.steps,
                          { title: 'New step', desc: 'New step description.' },
                        ],
                      },
                    },
                  },
                  KR: {
                    ...prev.i18n.KR,
                    bookingPage: {
                      ...prev.i18n.KR.bookingPage,
                      process: {
                        ...prev.i18n.KR.bookingPage.process,
                        steps: [
                          ...prev.i18n.KR.bookingPage.process.steps,
                          { title: '새 단계', desc: '단계 설명입니다.' },
                        ],
                      },
                    },
                  },
                },
              }))
            }
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm bước quy trình</span>
          </button>
        </div>

        <TriLangField
          label="Dòng ghi chú giữ bàn bên dưới Timeline"
          multiline
          values={{
            VN: draft.i18n.VN.bookingPage.process.note,
            EN: draft.i18n.EN.bookingPage.process.note,
            KR: draft.i18n.KR.bookingPage.process.note,
          }}
          onChange={(l, v) => setProcessField('note', l, v)}
        />
      </CollapsibleCard>

      <CollapsibleCard title="3. Quy trình Hủy / Đổi Đặt bàn" defaultOpen>
        <TriLangField
          label="Eyebrow Quy trình hủy/đổi"
          values={{
            VN: draft.i18n.VN.bookingPage.cancellation.eyebrow,
            EN: draft.i18n.EN.bookingPage.cancellation.eyebrow,
            KR: draft.i18n.KR.bookingPage.cancellation.eyebrow,
          }}
          onChange={(l, v) => setCancellationField('eyebrow', l, v)}
        />
        <TriLangField
          label="Tiêu đề Quy trình hủy/đổi"
          values={{
            VN: draft.i18n.VN.bookingPage.cancellation.title,
            EN: draft.i18n.EN.bookingPage.cancellation.title,
            KR: draft.i18n.KR.bookingPage.cancellation.title,
          }}
          onChange={(l, v) => setCancellationField('title', l, v)}
        />
        <TriLangField
          label="Mô tả phụ"
          values={{
            VN: draft.i18n.VN.bookingPage.cancellation.subtitle,
            EN: draft.i18n.EN.bookingPage.cancellation.subtitle,
            KR: draft.i18n.KR.bookingPage.cancellation.subtitle,
          }}
          onChange={(l, v) => setCancellationField('subtitle', l, v)}
        />

        <div className="space-y-3 pt-2">
          <p className="text-xs font-bold text-white uppercase">Các điều khoản chính sách</p>
          {draft.i18n.VN.bookingPage.cancellation.items.map((_, idx) => (
            <div
              key={idx}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Điều khoản #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveCancelItem(idx, -1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                    title="Lên"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCancelItem(idx, 1)}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                    title="Xuống"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {cancelItemCount > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          i18n: {
                            VN: {
                              ...prev.i18n.VN,
                              bookingPage: {
                                ...prev.i18n.VN.bookingPage,
                                cancellation: {
                                  ...prev.i18n.VN.bookingPage.cancellation,
                                  items: prev.i18n.VN.bookingPage.cancellation.items.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              },
                            },
                            EN: {
                              ...prev.i18n.EN,
                              bookingPage: {
                                ...prev.i18n.EN.bookingPage,
                                cancellation: {
                                  ...prev.i18n.EN.bookingPage.cancellation,
                                  items: prev.i18n.EN.bookingPage.cancellation.items.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              },
                            },
                            KR: {
                              ...prev.i18n.KR,
                              bookingPage: {
                                ...prev.i18n.KR.bookingPage,
                                cancellation: {
                                  ...prev.i18n.KR.bookingPage.cancellation,
                                  items: prev.i18n.KR.bookingPage.cancellation.items.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              },
                            },
                          },
                        }))
                      }
                      className="p-1 text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                      title="Xóa mục"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <TriLangField
                label="Tiêu đề điều khoản"
                values={{
                  VN: draft.i18n.VN.bookingPage.cancellation.items[idx]?.title || '',
                  EN: draft.i18n.EN.bookingPage.cancellation.items[idx]?.title || '',
                  KR: draft.i18n.KR.bookingPage.cancellation.items[idx]?.title || '',
                }}
                onChange={(l, v) => updateCancelItem(idx, 'title', l, v)}
              />
              <TriLangField
                label="Nội dung chi tiết"
                multiline
                values={{
                  VN: draft.i18n.VN.bookingPage.cancellation.items[idx]?.desc || '',
                  EN: draft.i18n.EN.bookingPage.cancellation.items[idx]?.desc || '',
                  KR: draft.i18n.KR.bookingPage.cancellation.items[idx]?.desc || '',
                }}
                onChange={(l, v) => updateCancelItem(idx, 'desc', l, v)}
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
                    bookingPage: {
                      ...prev.i18n.VN.bookingPage,
                      cancellation: {
                        ...prev.i18n.VN.bookingPage.cancellation,
                        items: [
                          ...prev.i18n.VN.bookingPage.cancellation.items,
                          { title: 'Điều khoản mới', desc: 'Chi tiết điều khoản.' },
                        ],
                      },
                    },
                  },
                  EN: {
                    ...prev.i18n.EN,
                    bookingPage: {
                      ...prev.i18n.EN.bookingPage,
                      cancellation: {
                        ...prev.i18n.EN.bookingPage.cancellation,
                        items: [
                          ...prev.i18n.EN.bookingPage.cancellation.items,
                          { title: 'New rule', desc: 'Rule details.' },
                        ],
                      },
                    },
                  },
                  KR: {
                    ...prev.i18n.KR,
                    bookingPage: {
                      ...prev.i18n.KR.bookingPage,
                      cancellation: {
                        ...prev.i18n.KR.bookingPage.cancellation,
                        items: [
                          ...prev.i18n.KR.bookingPage.cancellation.items,
                          { title: '새 항목', desc: '항목 내용입니다.' },
                        ],
                      },
                    },
                  },
                },
              }))
            }
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm điều khoản</span>
          </button>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-3">
          <p className="text-xs font-bold text-white uppercase">Khung liên hệ đổi / hủy bên phải</p>
          <TriLangField
            label="Tiêu đề khung liên hệ"
            values={{
              VN: draft.i18n.VN.bookingPage.cancellation.contactTitle,
              EN: draft.i18n.EN.bookingPage.cancellation.contactTitle,
              KR: draft.i18n.KR.bookingPage.cancellation.contactTitle,
            }}
            onChange={(l, v) => setCancellationField('contactTitle', l, v)}
          />
          <TriLangField
            label="Mô tả khung liên hệ"
            multiline
            values={{
              VN: draft.i18n.VN.bookingPage.cancellation.contactDesc,
              EN: draft.i18n.EN.bookingPage.cancellation.contactDesc,
              KR: draft.i18n.KR.bookingPage.cancellation.contactDesc,
            }}
            onChange={(l, v) => setCancellationField('contactDesc', l, v)}
          />
          <TriLangField
            label="Nhãn nút Gọi hotline"
            values={{
              VN: draft.i18n.VN.bookingPage.cancellation.callHotlineBtn,
              EN: draft.i18n.EN.bookingPage.cancellation.callHotlineBtn,
              KR: draft.i18n.KR.bookingPage.cancellation.callHotlineBtn,
            }}
            onChange={(l, v) => setCancellationField('callHotlineBtn', l, v)}
          />
          <TriLangField
            label="Nhãn nút Gửi email hủy"
            values={{
              VN: draft.i18n.VN.bookingPage.cancellation.emailCancelBtn,
              EN: draft.i18n.EN.bookingPage.cancellation.emailCancelBtn,
              KR: draft.i18n.KR.bookingPage.cancellation.emailCancelBtn,
            }}
            onChange={(l, v) => setCancellationField('emailCancelBtn', l, v)}
          />
          <TriLangField
            label="Liên kết mở hộp thoại Tra cứu / Tự hủy đơn"
            values={{
              VN: draft.i18n.VN.bookingPage.cancellation.lookupLink,
              EN: draft.i18n.EN.bookingPage.cancellation.lookupLink,
              KR: draft.i18n.KR.bookingPage.cancellation.lookupLink,
            }}
            onChange={(l, v) => setCancellationField('lookupLink', l, v)}
          />
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="4. Hộp thoại Tra cứu / Tự hủy đơn bằng mã">
        <TriLangField
          label="Tiêu đề hộp thoại"
          values={{
            VN: draft.i18n.VN.bookingPage.lookupModal.title,
            EN: draft.i18n.EN.bookingPage.lookupModal.title,
            KR: draft.i18n.KR.bookingPage.lookupModal.title,
          }}
          onChange={(l, v) => setLookupField('title', l, v)}
        />
        <TriLangField
          label="Mô tả ngắn"
          values={{
            VN: draft.i18n.VN.bookingPage.lookupModal.subtitle,
            EN: draft.i18n.EN.bookingPage.lookupModal.subtitle,
            KR: draft.i18n.KR.bookingPage.lookupModal.subtitle,
          }}
          onChange={(l, v) => setLookupField('subtitle', l, v)}
        />
        <TriLangField
          label="Thông báo khi sát giờ không thể tự hủy"
          multiline
          values={{
            VN: draft.i18n.VN.bookingPage.lookupModal.tooLateMsg,
            EN: draft.i18n.EN.bookingPage.lookupModal.tooLateMsg,
            KR: draft.i18n.KR.bookingPage.lookupModal.tooLateMsg,
          }}
          onChange={(l, v) => setLookupField('tooLateMsg', l, v)}
        />
        <TriLangField
          label="Thông báo khi tự hủy thành công"
          multiline
          values={{
            VN: draft.i18n.VN.bookingPage.lookupModal.cancelSuccessMsg,
            EN: draft.i18n.EN.bookingPage.lookupModal.cancelSuccessMsg,
            KR: draft.i18n.KR.bookingPage.lookupModal.cancelSuccessMsg,
          }}
          onChange={(l, v) => setLookupField('cancelSuccessMsg', l, v)}
        />
      </CollapsibleCard>
    </div>
  );
};
