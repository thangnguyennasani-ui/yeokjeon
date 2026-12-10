import React, { useCallback, useEffect, useState } from 'react';
import { Upload, Copy, Trash2, Check, Film, X, RefreshCw } from 'lucide-react';

export interface UploadedMediaFile {
  name: string;
  url: string;
  size: number;
  createdAt: string;
}

interface UploadProgressItem {
  id: string;
  name: string;
  progress: number;
  error?: string;
}

interface AdminMediaLibraryProps {
  onSelectUrl?: (url: string) => void;
  onClosePicker?: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  serverStorageWritable: boolean;
}

const ALLOWED_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'mp4', 'webm'];
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 150 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminMediaLibrary: React.FC<AdminMediaLibraryProps> = ({
  onSelectUrl,
  onClosePicker,
  onNotify,
  serverStorageWritable,
}) => {
  const [files, setFiles] = useState<UploadedMediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const [uploads, setUploads] = useState<UploadProgressItem[]>([]);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/uploads', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as { files: UploadedMediaFile[] };
        setFiles(data.files || []);
      }
    } catch {
      // ignore if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const optimizeImageForUpload = async (file: File): Promise<File> => {
    const MAX_SAFE = 3.6 * 1024 * 1024;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (file.size <= MAX_SAFE || !['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      return file;
    }
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('load'));
        el.src = url;
      });
      URL.revokeObjectURL(url);
      const scale = Math.min(1, 2200 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const mime = ext === 'png' ? 'image/webp' : 'image/jpeg';
      const outExt = ext === 'png' ? 'webp' : 'jpg';
      const base = file.name.replace(/\.[^.]+$/, '');
      for (const q of [0.88, 0.75, 0.65]) {
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, mime, q));
        if (blob && blob.size <= MAX_SAFE) {
          return new File([blob], `${base}.${outExt}`, { type: mime });
        }
      }
    } catch {
      // ignore
    }
    return file;
  };

  const uploadSingleFile = async (rawFile: File) => {
    const ext = rawFile.name.split('.').pop()?.toLowerCase() || '';
    const itemId = `${Date.now()}-${rawFile.name}`;

    if (!ALLOWED_EXTS.includes(ext)) {
      onNotify(`Tệp "${rawFile.name}" không hợp lệ. Chỉ hỗ trợ ${ALLOWED_EXTS.join(', ')}.`, 'error');
      return;
    }
    const isVideoFile = ext === 'mp4' || ext === 'webm';
    const maxBytes = isVideoFile ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (rawFile.size > maxBytes) {
      onNotify(
        `Tệp "${rawFile.name}" vượt quá giới hạn ${isVideoFile ? '150MB cho video' : '15MB cho ảnh'}.`,
        'error'
      );
      return;
    }

    if (!serverStorageWritable) {
      onNotify('Máy chủ đang ở chế độ chỉ đọc nên không thể tải tệp lên /uploads.', 'error');
      return;
    }

    const file = await optimizeImageForUpload(rawFile);
    setUploads((prev) => [...prev, { id: itemId, name: file.name, progress: 0 }]);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.withCredentials = true;
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        setUploads((prev) => prev.map((u) => (u.id === itemId ? { ...u, progress: pct } : u)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        let githubCommitted = false;
        try {
          const parsed = JSON.parse(xhr.responseText);
          githubCommitted = Boolean(parsed?.githubCommitted);
        } catch {
          // ignore
        }
        setUploads((prev) => prev.filter((u) => u.id !== itemId));
        onNotify(
          githubCommitted
            ? `Đã tải lên & lưu ${file.name} vào GitHub!`
            : `Đã tải lên ${file.name}`
        );
        fetchFiles();
      } else {
        let errMsg =
          xhr.status === 413
            ? 'Tệp vượt quá giới hạn ~4.5MB của Vercel Serverless. Vui lòng nén ảnh nhỏ hơn.'
            : 'Tải lên thất bại.';
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (parsed?.error) errMsg = parsed.error;
        } catch {
          // ignore
        }
        setUploads((prev) =>
          prev.map((u) => (u.id === itemId ? { ...u, error: errMsg } : u))
        );
        onNotify(errMsg, 'error');
      }
    };

    xhr.onerror = () => {
      onNotify(`Lỗi kết nối khi tải lên ${file.name}.`, 'error');
      setUploads((prev) => prev.filter((u) => u.id !== itemId));
    };

    const formData = new FormData();
    formData.append('file', file);
    xhr.send(formData);
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    Array.from(fileList).forEach((f) => {
      void uploadSingleFile(f);
    });
  };

  const handleDelete = async (name: string) => {
    try {
      const res = await fetch(`/api/uploads/${encodeURIComponent(name)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (!res.ok) throw new Error('Delete failed');
      setFiles((prev) => prev.filter((f) => f.name !== name));
      setConfirmDelete(null);
      onNotify('Đã xóa tệp khỏi thư viện.');
    } catch {
      onNotify('Không thể xóa tệp.', 'error');
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(url);
    onNotify('Đã sao chép đường dẫn ảnh.');
    setTimeout(() => setCopiedUrl(null), 1800);
  };

  return (
    <div className="space-y-5">
      {onClosePicker && (
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-bold text-base text-white">Chọn ảnh từ Thư viện Media</h3>
          <button
            type="button"
            onClick={onClosePicker}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#E60012] flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Drag & drop zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-[10px] p-6 cursor-pointer transition-colors ${
          dragOver
            ? 'border-[#E60012] bg-[#E60012]/10'
            : 'border-white/20 hover:border-white/40 bg-[#141414]'
        }`}
      >
        <Upload className="w-7 h-7 text-[#E60012] mb-2" />
        <p className="text-sm font-semibold text-white">
          Kéo thả nhiều ảnh/video vào đây hoặc nhấn để chọn tệp
        </p>
        <p className="text-xs text-[#9A9A9A] mt-1">
          Ảnh tối đa 15MB (JPG, PNG, WEBP, GIF, SVG) · Video MP4/WEBM tối đa 150MB
        </p>
        <input
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.mp4,.webm"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>

      {/* Active Upload Progress Bars */}
      {uploads.length > 0 && (
        <div className="space-y-2">
          {uploads.map((u) => (
            <div
              key={u.id}
              className="bg-[#181818] border border-white/10 rounded-[6px] p-3 text-xs"
            >
              <div className="flex justify-between mb-1">
                <span className="truncate font-medium text-white">{u.name}</span>
                <span className="text-[#B8B8B8] tabular-nums">{u.progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${u.error ? 'bg-amber-500' : 'bg-[#E60012]'}`}
                  style={{ width: `${u.progress}%` }}
                />
              </div>
              {u.error && <p className="text-[#E60012] mt-1">{u.error}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Refresh bar */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#9A9A9A] tabular-nums">
          Tổng số tệp đã tải lên: {files.length}
        </span>
        <button
          type="button"
          onClick={fetchFiles}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8B8B8] hover:text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-10 text-center text-xs text-[#9A9A9A]">Đang tải thư viện media...</div>
      ) : files.length === 0 ? (
        <div className="py-10 text-center text-xs text-[#9A9A9A] bg-[#141414] rounded-[8px] border border-white/10">
          Chưa có tệp nào trong thư mục /uploads. Hãy tải lên ảnh hoặc video đầu tiên.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file) => {
            const isVideo = /\.(mp4|webm)$/i.test(file.name);
            return (
              <div
                key={file.name}
                className="bg-[#161616] border border-white/10 rounded-[8px] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
                  {isVideo ? (
                    <div className="flex flex-col items-center gap-1 text-white/75">
                      <Film className="w-7 h-7 text-[#E60012]" />
                      <span className="text-[10px] uppercase font-bold">Video</span>
                    </div>
                  ) : (
                    <img
                      src={file.url}
                      alt={file.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-white truncate" title={file.name}>
                      {file.name}
                    </p>
                    <p className="text-[10px] text-[#8E8E8E] tabular-nums">
                      {formatBytes(file.size)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    {onSelectUrl ? (
                      <button
                        type="button"
                        onClick={() => onSelectUrl(file.url)}
                        className="flex-1 bg-[#E60012] hover:bg-[#B3000F] text-white text-[11px] font-bold py-1.5 rounded-[4px] cursor-pointer"
                      >
                        Chọn ảnh
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCopy(file.url)}
                        className="flex-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold py-1.5 rounded-[4px] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {copiedUrl === file.url ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedUrl === file.url ? 'Đã chép' : 'Chép URL'}</span>
                      </button>
                    )}

                    {confirmDelete === file.name ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(file.name)}
                        className="bg-[#E60012] text-white text-[10px] font-bold px-2 py-1.5 rounded-[4px] cursor-pointer"
                      >
                        Xác nhận
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(file.name)}
                        aria-label={`Xóa ${file.name}`}
                        className="w-7 h-7 bg-white/5 hover:bg-[#E60012]/80 text-[#B8B8B8] hover:text-white rounded-[4px] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
