import React, { useState } from 'react';
import { ChevronDown, Upload, FolderOpen, RotateCcw } from 'lucide-react';
import { Language } from '../../i18n/translations';
import { AdminMediaLibrary } from './AdminMediaLibrary';

export const CollapsibleCard: React.FC<{
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, subtitle, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-[#141414] border border-white/10 rounded-[10px] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
      >
        <div>
          <h3 className="font-bold text-sm text-white uppercase tracking-wide">{title}</h3>
          {subtitle && <p className="text-xs text-[#9A9A9A] mt-0.5">{subtitle}</p>}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#B8B8B8] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="px-5 pb-5 pt-2 border-t border-white/10 space-y-4">{children}</div>}
    </div>
  );
};

export const TriLangField: React.FC<{
  label: string;
  values: Record<Language, string>;
  onChange: (lang: Language, val: string) => void;
  multiline?: boolean;
  maxLength?: number;
  required?: boolean;
  showMarkupHint?: boolean;
}> = ({
  label,
  values,
  onChange,
  multiline = false,
  maxLength = 600,
  required = false,
  showMarkupHint = false,
}) => {
  const langs: { code: Language; name: string }[] = [
    { code: 'VN', name: 'Tiếng Việt (VN)' },
    { code: 'EN', name: 'English (EN)' },
    { code: 'CN', name: '简体中文 (CN)' },
  ];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[#D4D4D4]">
          {label} {required && <span className="text-[#E60012]">*</span>}
        </label>
        {showMarkupHint && (
          <span className="text-[10px] text-[#8E8E8E]">
            Mẹo: dùng <code className="text-[#E60012]">*từ*</code> để tô đỏ, Enter để xuống dòng
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {langs.map((l) => (
          <div key={l.code}>
            <span className="block text-[10px] font-semibold text-[#8E8E8E] mb-1">
              {l.name}
            </span>
            {multiline ? (
              <textarea
                rows={3}
                maxLength={maxLength}
                value={values[l.code] || ''}
                onChange={(e) => onChange(l.code, e.target.value)}
                className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-3 py-2 text-xs text-white focus:outline-none resize-y"
              />
            ) : (
              <input
                type="text"
                maxLength={maxLength}
                value={values[l.code] || ''}
                onChange={(e) => onChange(l.code, e.target.value)}
                className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-3 py-2 text-xs text-white focus:outline-none"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ImageSlot: React.FC<{
  label: string;
  url: string;
  alt?: string;
  defaultUrl: string;
  onChangeUrl: (url: string) => void;
  onChangeAlt?: (alt: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  serverStorageWritable: boolean;
}> = ({
  label,
  url,
  alt,
  defaultUrl,
  onChangeUrl,
  onChangeAlt,
  onNotify,
  serverStorageWritable,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'mp4', 'webm'].includes(ext)) {
      onNotify('Định dạng ảnh không hợp lệ.', 'error');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      onNotify('Dung lượng ảnh tối đa 15MB.', 'error');
      return;
    }
    if (!serverStorageWritable) {
      onNotify('Máy chủ đang ở chế độ chỉ đọc; vui lòng dán URL hoặc dùng đường dẫn mặc định.', 'error');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body: formData,
      });
      if (res.status === 413) {
        throw new Error('Ảnh vượt quá giới hạn ~4.5MB của Vercel. Vui lòng chọn ảnh nhẹ hơn.');
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Upload lỗi');
      onChangeUrl(data.url);
      onNotify(
        data?.githubCommitted
          ? 'Đã tải ảnh lên GitHub. Nhấn "Lưu thay đổi" để áp dụng vào website!'
          : 'Đã thay ảnh mới.'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Tải ảnh lên thất bại.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-3.5 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        <div className="w-24 h-20 rounded-[6px] overflow-hidden bg-black border border-white/10 shrink-0 flex items-center justify-center">
          {url ? (
            <img src={url} alt={alt || label} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[10px] text-[#777]">Trống</span>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-white truncate">{label}</span>
          </div>

          <input
            type="text"
            value={url}
            onChange={(e) => onChangeUrl(e.target.value)}
            placeholder="/uploads/..."
            className="w-full bg-[#121212] border border-white/15 focus:border-[#E60012] rounded-[5px] px-2.5 py-1.5 text-[11px] text-[#CCCCCC] focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 bg-[#E60012] hover:bg-[#B3000F] text-white text-[11px] font-bold px-3 py-1.5 rounded-[4px] cursor-pointer">
              <Upload className="w-3 h-3" />
              <span>{uploading ? 'Đang tải...' : 'Thay ảnh'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.mp4,.webm"
                className="hidden"
                onChange={handleDirectUpload}
              />
            </label>

            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold px-3 py-1.5 rounded-[4px] cursor-pointer"
            >
              <FolderOpen className="w-3 h-3" />
              <span>Thư viện</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeUrl(defaultUrl)}
              className="inline-flex items-center gap-1 text-[11px] text-[#B8B8B8] hover:text-white px-2 py-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Mặc định</span>
            </button>
          </div>
        </div>
      </div>

      {onChangeAlt && (
        <div>
          <label className="block text-[10px] font-semibold text-[#8E8E8E] mb-1">
            Mô tả ảnh (Alt text SEO)
          </label>
          <input
            type="text"
            value={alt || ''}
            onChange={(e) => onChangeAlt(e.target.value)}
            className="w-full bg-[#121212] border border-white/10 focus:border-[#E60012] rounded-[5px] px-2.5 py-1.5 text-[11px] text-white focus:outline-none"
          />
        </div>
      )}

      {pickerOpen && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[820px] max-h-[85vh] overflow-y-auto bg-[#121212] border border-white/15 rounded-[12px] p-5">
            <AdminMediaLibrary
              serverStorageWritable={serverStorageWritable}
              onNotify={onNotify}
              onClosePicker={() => setPickerOpen(false)}
              onSelectUrl={(selected) => {
                onChangeUrl(selected);
                setPickerOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
