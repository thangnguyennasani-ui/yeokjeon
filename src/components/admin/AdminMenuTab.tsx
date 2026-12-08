import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Search,
  Star,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Language } from '../../i18n/translations';
import { MEDIA_ASSETS, MenuCategoryKey } from '../../data/brandData';
import { AdminDishItem, SiteContent } from '../../data/defaultContent';
import { CollapsibleCard, ImageSlot, TriLangField } from './AdminFields';

interface AdminMenuTabProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  serverStorageWritable: boolean;
}

const CATEGORY_OPTIONS: { value: MenuCategoryKey; label: string }[] = [
  { value: 'main', label: 'Món chính' },
  { value: 'side', label: 'Món ăn kèm' },
  { value: 'dry', label: 'Đồ nhắm khô & snack' },
  { value: 'dessert', label: 'Tráng miệng' },
  { value: 'rice', label: 'Cơm & món phụ' },
  { value: 'drinks', label: 'Đồ uống (Bia Tuyết)' },
];

export const AdminMenuTab: React.FC<AdminMenuTabProps> = ({
  draft,
  updateDraft,
  onNotify,
  serverStorageWritable,
}) => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | MenuCategoryKey>('all');
  const [editingDishId, setEditingDishId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const filteredDishes = draft.dishes.filter((dish) => {
    const matchCat = filterCat === 'all' || dish.category === filterCat;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      dish.names.VN.toLowerCase().includes(q) ||
      dish.names.EN.toLowerCase().includes(q) ||
      dish.krName.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const handleUpdateDish = (id: string, patch: Partial<AdminDishItem>) => {
    updateDraft((prev) => ({
      ...prev,
      dishes: prev.dishes.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const handleAddDish = () => {
    const newDish: AdminDishItem = {
      id: `dish-${Date.now()}`,
      category: filterCat === 'all' ? 'main' : filterCat,
      image: MEDIA_ASSETS.spicyNoodles,
      objectPos: 'center center',
      isBest: false,
      hidden: false,
      price: '169.000₫',
      krName: '할맥 신메뉴',
      names: {
        VN: 'Món mới Halmaek',
        EN: 'New Halmaek Dish',
        CN: 'Halmaek 新品美食',
      },
      descriptions: {
        VN: 'Mô tả món ăn mới tại Halmaek Bia Bà Ngoại.',
        EN: 'Description for the new dish at Halmaek.',
        CN: 'Halmaek 新菜品介绍。',
      },
    };
    updateDraft((prev) => ({ ...prev, dishes: [newDish, ...prev.dishes] }));
    setEditingDishId(newDish.id);
    onNotify('Đã thêm món mới. Đừng quên nhấn Lưu.');
  };

  const handleDuplicateDish = (dish: AdminDishItem) => {
    const copy: AdminDishItem = {
      ...structuredClone(dish),
      id: `dish-${Date.now()}`,
      names: {
        VN: `${dish.names.VN} (Bản sao)`,
        EN: `${dish.names.EN} (Copy)`,
        CN: `${dish.names.CN} (副本)`,
      },
    };
    updateDraft((prev) => ({ ...prev, dishes: [copy, ...prev.dishes] }));
    onNotify('Đã nhân bản món ăn.');
  };

  const handleDropDish = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    updateDraft((prev) => {
      const list = [...prev.dishes];
      const fromIdx = list.findIndex((d) => d.id === draggedId);
      const toIdx = list.findIndex((d) => d.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...prev, dishes: list };
    });
    setDraggedId(null);
  };

  const editingDish = draft.dishes.find((d) => d.id === editingDishId) || null;

  return (
    <div className="space-y-4">
      {/* 1. Menu Hero 5 photos */}
      <CollapsibleCard title="1. Ảnh nền Marquee đầu trang Menu (5 ảnh)">
        <div className="grid grid-cols-1 gap-3">
          {draft.menuConfig.heroPhotos.map((photo, idx) => (
            <ImageSlot
              key={photo.id}
              label={`Ảnh Hero Menu #${idx + 1}`}
              url={photo.url}
              alt={photo.alt}
              defaultUrl={MEDIA_ASSETS.spicyNoodles}
              onChangeUrl={(u) =>
                updateDraft((prev) => ({
                  ...prev,
                  menuConfig: {
                    ...prev.menuConfig,
                    heroPhotos: prev.menuConfig.heroPhotos.map((p) =>
                      p.id === photo.id ? { ...p, url: u } : p
                    ),
                  },
                }))
              }
              onChangeAlt={(a) =>
                updateDraft((prev) => ({
                  ...prev,
                  menuConfig: {
                    ...prev.menuConfig,
                    heroPhotos: prev.menuConfig.heroPhotos.map((p) =>
                      p.id === photo.id ? { ...p, alt: a } : p
                    ),
                  },
                }))
              }
              onNotify={onNotify}
              serverStorageWritable={serverStorageWritable}
            />
          ))}
        </div>
      </CollapsibleCard>

      {/* 2. Best of the Best 3D Carousel (5-12 images) */}
      <CollapsibleCard
        title="2. Carousel 3D 'Best of the Best' (5–12 mục)"
        subtitle="Hiển thị dạng trụ xoay 3D trên desktop và trượt ngang trên di động"
      >
        <div className="space-y-3">
          {draft.menuConfig.bestCarousel.map((item, idx) => (
            <div
              key={item.id}
              className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#E60012]">Mục 3D #{idx + 1}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (idx === 0) return;
                      updateDraft((prev) => {
                        const list = [...prev.menuConfig.bestCarousel];
                        [list[idx], list[idx - 1]] = [list[idx - 1], list[idx]];
                        return { ...prev, menuConfig: { ...prev.menuConfig, bestCarousel: list } };
                      });
                    }}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (idx === draft.menuConfig.bestCarousel.length - 1) return;
                      updateDraft((prev) => {
                        const list = [...prev.menuConfig.bestCarousel];
                        [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
                        return { ...prev, menuConfig: { ...prev.menuConfig, bestCarousel: list } };
                      });
                    }}
                    className="p-1 text-[#B8B8B8] hover:text-white cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {draft.menuConfig.bestCarousel.length > 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          menuConfig: {
                            ...prev.menuConfig,
                            bestCarousel: prev.menuConfig.bestCarousel.filter(
                              (c) => c.id !== item.id
                            ),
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
              <ImageSlot
                label="Ảnh thẻ 3D"
                url={item.url}
                defaultUrl={MEDIA_ASSETS.signatureMugs}
                onChangeUrl={(u) =>
                  updateDraft((prev) => ({
                    ...prev,
                    menuConfig: {
                      ...prev.menuConfig,
                      bestCarousel: prev.menuConfig.bestCarousel.map((c) =>
                        c.id === item.id ? { ...c, url: u } : c
                      ),
                    },
                  }))
                }
                onNotify={onNotify}
                serverStorageWritable={serverStorageWritable}
              />
              <TriLangField
                label="Tên món hiển thị"
                values={item.title}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    menuConfig: {
                      ...prev.menuConfig,
                      bestCarousel: prev.menuConfig.bestCarousel.map((c) =>
                        c.id === item.id ? { ...c, title: { ...c.title, [l]: v } } : c
                      ),
                    },
                  }))
                }
              />
            </div>
          ))}
          {draft.menuConfig.bestCarousel.length < 12 && (
            <button
              type="button"
              onClick={() =>
                updateDraft((prev) => ({
                  ...prev,
                  menuConfig: {
                    ...prev.menuConfig,
                    bestCarousel: [
                      ...prev.menuConfig.bestCarousel,
                      {
                        id: `best-${Date.now()}`,
                        url: MEDIA_ASSETS.crispyChicken,
                        krName: '베스트 메뉴',
                        title: {
                          VN: 'Món đặc sắc mới',
                          EN: 'New Best Dish',
                          CN: '人气新菜品',
                        },
                      },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[5px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm ảnh vào Carousel 3D</span>
            </button>
          )}
        </div>
      </CollapsibleCard>

      {/* 3. Pairing Banner */}
      <CollapsibleCard title="3. Banner Pairing (Bữa ăn và ly bia)">
        <ImageSlot
          label="Ảnh nền Pairing Banner"
          url={draft.media.pairingBanner}
          alt={draft.mediaAlts.pairingBanner}
          defaultUrl={MEDIA_ASSETS.pubInterior}
          onChangeUrl={(u) =>
            updateDraft((prev) => ({ ...prev, media: { ...prev.media, pairingBanner: u } }))
          }
          onChangeAlt={(a) =>
            updateDraft((prev) => ({
              ...prev,
              mediaAlts: { ...prev.mediaAlts, pairingBanner: a },
            }))
          }
          onNotify={onNotify}
          serverStorageWritable={serverStorageWritable}
        />
        <TriLangField
          label="Tiêu đề dòng 1"
          values={{
            VN: draft.i18n.VN.menuPage.pairingTitle1,
            EN: draft.i18n.EN.menuPage.pairingTitle1,
            CN: draft.i18n.CN.menuPage.pairingTitle1,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  menuPage: { ...prev.i18n[l].menuPage, pairingTitle1: v },
                },
              },
            }))
          }
        />
        <TriLangField
          label="Tiêu đề dòng 2 (Đỏ)"
          values={{
            VN: draft.i18n.VN.menuPage.pairingTitle2,
            EN: draft.i18n.EN.menuPage.pairingTitle2,
            CN: draft.i18n.CN.menuPage.pairingTitle2,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  menuPage: { ...prev.i18n[l].menuPage, pairingTitle2: v },
                },
              },
            }))
          }
        />
        <TriLangField
          label="Mô tả Pairing"
          multiline
          values={{
            VN: draft.i18n.VN.menuPage.pairingDesc,
            EN: draft.i18n.EN.menuPage.pairingDesc,
            CN: draft.i18n.CN.menuPage.pairingDesc,
          }}
          onChange={(l, v) =>
            updateDraft((prev) => ({
              ...prev,
              i18n: {
                ...prev.i18n,
                [l]: {
                  ...prev.i18n[l],
                  menuPage: { ...prev.i18n[l].menuPage, pairingDesc: v },
                },
              },
            }))
          }
        />
      </CollapsibleCard>

      {/* 4. Patent / Ice-beer feature cards (4 items) */}
      <CollapsibleCard title="4. Công nghệ ủ lạnh độc quyền (4 thẻ tính năng)">
        <div className="space-y-3">
          {draft.menuConfig.patentFeatures.map((pat, idx) => (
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
                  updateDraft((prev) => ({
                    ...prev,
                    menuConfig: {
                      ...prev.menuConfig,
                      patentFeatures: prev.menuConfig.patentFeatures.map((p) =>
                        p.id === pat.id ? { ...p, image: u } : p
                      ),
                    },
                  }))
                }
                onNotify={onNotify}
                serverStorageWritable={serverStorageWritable}
              />
              <TriLangField
                label="Tiêu đề"
                values={pat.title}
                onChange={(l, v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    menuConfig: {
                      ...prev.menuConfig,
                      patentFeatures: prev.menuConfig.patentFeatures.map((p) =>
                        p.id === pat.id ? { ...p, title: { ...p.title, [l]: v } } : p
                      ),
                    },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </CollapsibleCard>

      {/* 5. DISHES CRUD */}
      <CollapsibleCard
        title={`5. Danh sách Món ăn & Đồ uống (${draft.dishes.length} món)`}
        subtitle="Kéo thả để sắp xếp thứ tự, bật/tắt Best Seller, ẩn món hoặc chỉnh sửa chi tiết"
        defaultOpen
      >
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex flex-1 gap-2">
            <div className="relative flex-1 max-w-[260px]">
              <Search className="w-3.5 h-3.5 text-[#8E8E8E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên món..."
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#E60012]"
              />
            </div>

            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value as 'all' | MenuCategoryKey)}
              className="bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="all">Tất cả danh mục</option>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleAddDish}
            className="inline-flex items-center justify-center gap-1.5 bg-[#E60012] hover:bg-[#B3000F] text-white text-xs font-bold px-4 py-2 rounded-[6px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm món mới</span>
          </button>
        </div>

        {/* Dish Editor Panel when editing */}
        {editingDish && (
          <div className="bg-[#191919] border border-[#E60012]/50 rounded-[10px] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h4 className="font-bold text-sm text-[#E60012]">
                Đang chỉnh sửa: {editingDish.names.VN}
              </h4>
              <button
                type="button"
                onClick={() => setEditingDishId(null)}
                className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
              >
                Đóng trình sửa
              </button>
            </div>

            <ImageSlot
              label="Ảnh món ăn (Khuyên dùng PNG nền trong suốt)"
              url={editingDish.image}
              defaultUrl={MEDIA_ASSETS.spicyNoodles}
              onChangeUrl={(u) => handleUpdateDish(editingDish.id, { image: u })}
              onNotify={onNotify}
              serverStorageWritable={serverStorageWritable}
            />

            <TriLangField
              label="Tên món ăn"
              required
              values={editingDish.names}
              onChange={(l: Language, v) =>
                handleUpdateDish(editingDish.id, {
                  names: { ...editingDish.names, [l]: v },
                })
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
                  Tên tiếng Hàn (Sub-label)
                </label>
                <input
                  type="text"
                  value={editingDish.krName}
                  onChange={(e) => handleUpdateDish(editingDish.id, { krName: e.target.value })}
                  className="w-full bg-[#121212] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
                  Danh mục
                </label>
                <select
                  value={editingDish.category}
                  onChange={(e) =>
                    handleUpdateDish(editingDish.id, {
                      category: e.target.value as MenuCategoryKey,
                    })
                  }
                  className="w-full bg-[#121212] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#D4D4D4] mb-1">
                  Giá hiển thị
                </label>
                <input
                  type="text"
                  value={editingDish.price}
                  onChange={(e) => handleUpdateDish(editingDish.id, { price: e.target.value })}
                  className="w-full bg-[#121212] border border-white/15 rounded-[6px] px-3 py-2 text-xs text-white tabular-nums"
                />
              </div>
            </div>

            <TriLangField
              label="Mô tả chi tiết món"
              multiline
              showMarkupHint
              values={editingDish.descriptions}
              onChange={(l: Language, v) =>
                handleUpdateDish(editingDish.id, {
                  descriptions: { ...editingDish.descriptions, [l]: v },
                })
              }
            />

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingDish.isBest)}
                  onChange={(e) => handleUpdateDish(editingDish.id, { isBest: e.target.checked })}
                  className="accent-[#E60012]"
                />
                <span>Đánh dấu Best Seller</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingDish.hidden)}
                  onChange={(e) => handleUpdateDish(editingDish.id, { hidden: e.target.checked })}
                  className="accent-[#E60012]"
                />
                <span>Ẩn món khỏi trang công khai</span>
              </label>
            </div>
          </div>
        )}

        {/* Dishes List with Drag-Drop */}
        <div className="space-y-2">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              draggable
              onDragStart={() => setDraggedId(dish.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropDish(dish.id)}
              className={`flex items-center gap-3 bg-[#1A1A1A] border rounded-[8px] p-2.5 transition-colors ${
                editingDishId === dish.id
                  ? 'border-[#E60012]'
                  : 'border-white/10 hover:border-white/25'
              } ${dish.hidden ? 'opacity-55' : ''}`}
            >
              <span className="text-[#777] cursor-grab px-1" title="Kéo để sắp xếp">
                <GripVertical className="w-4 h-4" />
              </span>

              <div className="w-12 h-12 rounded-[6px] overflow-hidden bg-black shrink-0">
                <img
                  src={dish.image}
                  alt={dish.names.VN}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-white truncate">{dish.names.VN}</p>
                  {dish.isBest && (
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-[#9A9A9A] truncate">
                  {dish.krName} · <span className="text-[#E60012] font-semibold">{dish.price}</span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleUpdateDish(dish.id, { isBest: !dish.isBest })}
                  title="Bật/tắt Best Seller"
                  className={`p-1.5 rounded-[5px] cursor-pointer ${
                    dish.isBest
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-white/5 text-[#8E8E8E] hover:text-white'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateDish(dish.id, { hidden: !dish.hidden })}
                  title={dish.hidden ? 'Hiện món' : 'Ẩn món'}
                  className="p-1.5 rounded-[5px] bg-white/5 text-[#B8B8B8] hover:text-white cursor-pointer"
                >
                  {dish.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleDuplicateDish(dish)}
                  title="Nhân bản món"
                  className="p-1.5 rounded-[5px] bg-white/5 text-[#B8B8B8] hover:text-white cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setEditingDishId((prev) => (prev === dish.id ? null : dish.id))
                  }
                  className="px-2.5 py-1 rounded-[5px] bg-white/10 hover:bg-[#E60012] text-white text-[11px] font-bold cursor-pointer"
                >
                  Sửa
                </button>

                {confirmDeleteId === dish.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      updateDraft((prev) => ({
                        ...prev,
                        dishes: prev.dishes.filter((d) => d.id !== dish.id),
                      }));
                      if (editingDishId === dish.id) setEditingDishId(null);
                      setConfirmDeleteId(null);
                      onNotify('Đã xóa món ăn.');
                    }}
                    className="px-2 py-1 rounded-[5px] bg-[#E60012] text-white text-[10px] font-bold cursor-pointer"
                  >
                    Xác nhận
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(dish.id)}
                    title="Xóa món"
                    className="p-1.5 rounded-[5px] bg-white/5 text-[#B8B8B8] hover:text-[#E60012] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CollapsibleCard>
    </div>
  );
};
