import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Home,
  UtensilsCrossed,
  BookOpen,
  Settings,
  Image as ImageIcon,
  Save,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Menu as MenuIcon,
  X,
  CalendarCheck,
  Map as MapIcon,
  ClipboardList,
  RefreshCw,
} from 'lucide-react';
import { LOCAL_CONTENT_FALLBACK_KEY, useContent } from '../context/ContentContext';
import { createDefaultContent, SiteContent } from '../data/defaultContent';
import { MEDIA_ASSETS } from '../data/brandData';
import { AdminHomeTab } from '../components/admin/AdminHomeTab';
import { AdminMenuTab } from '../components/admin/AdminMenuTab';
import { AdminBrandTab, AdminSettingsTab } from '../components/admin/AdminBrandAndSettingsTab';
import { AdminMediaLibrary } from '../components/admin/AdminMediaLibrary';
import { AdminTableMapperTab } from '../components/admin/AdminTableMapperTab';
import { AdminBookingsTab } from '../components/admin/AdminBookingsTab';
import { AdminBookingPageTab } from '../components/admin/AdminBookingPageTab';

type AdminTab =
  | 'dashboard'
  | 'bookings'
  | 'floorplan'
  | 'bookingPage'
  | 'home'
  | 'menu'
  | 'brand'
  | 'settings'
  | 'media';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export const AdminPage: React.FC = () => {
  const { content, setContent, refreshContent, serverReachable } = useContent();

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [storageWritable, setStorageWritable] = useState(true);
  const [githubConfigured, setGithubConfigured] = useState(false);
  const [githubRepoLabel, setGithubRepoLabel] = useState<string | null>(null);
  const [githubBranch, setGithubBranch] = useState('main');
  const [onVercel, setOnVercel] = useState(false);
  const [apiUnavailableReason, setApiUnavailableReason] = useState<string | null>(null);
  const [githubStatus, setGithubStatus] = useState<{
    checking: boolean;
    ok?: boolean;
    message?: string;
  } | null>(null);
  const [lastCommitInfo, setLastCommitInfo] = useState<{ sha?: string; url?: string } | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(content));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastState[]>([]);
  const [newBookingsCount, setNewBookingsCount] = useState(0);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Inject robots noindex,nofollow meta tag for /admin
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const prevContent = meta?.getAttribute('content') || '';
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex,nofollow';
    const prevTitle = document.title;
    document.title = 'Quản trị nội dung – Halmaek Bia Bà Ngoại';

    return () => {
      document.title = prevTitle;
      if (created && meta?.parentNode) {
        meta.parentNode.removeChild(meta);
      } else if (meta) {
        meta.content = prevContent;
      }
    };
  }, []);

  // Sync draft when initial content loads and not dirty
  useEffect(() => {
    if (!dirty) {
      setDraft(structuredClone(content));
    }
  }, [content, dirty]);

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Check authentication status
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/me', { credentials: 'include', cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          authenticated: boolean;
          usingDefaultPassword: boolean;
          storageWritable: boolean;
          githubConfigured?: boolean;
          githubRepoLabel?: string | null;
          githubBranch?: string;
          onVercel?: boolean;
        };
        if (!cancelled) {
          setAuthenticated(Boolean(data.authenticated));
          setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
          setStorageWritable(Boolean(data.storageWritable));
          setGithubConfigured(Boolean(data.githubConfigured));
          setGithubRepoLabel(data.githubRepoLabel || null);
          setGithubBranch(data.githubBranch || 'main');
          setOnVercel(Boolean(data.onVercel));
          setApiUnavailableReason(null);
        }
      } catch (err) {
        // Static/offline fallback mode allows local browser editing with Export/Import
        if (!cancelled) {
          setStorageWritable(false);
          setAuthenticated(true);
          setApiUnavailableReason(
            err instanceof Error ? err.message : 'Không thể kết nối API'
          );
        }
      } finally {
        if (!cancelled) setAuthChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const checkGitHubStatus = useCallback(async (showToast = false) => {
    setGithubStatus((prev) => ({ ...prev, checking: true }));
    try {
      const res = await fetch('/api/github/status', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        configured: boolean;
        ok: boolean;
        message: string;
      };
      setGithubStatus({ checking: false, ok: data.ok, message: data.message });
      if (showToast) {
        notify(data.message, data.ok ? 'success' : 'error');
      }
    } catch {
      setGithubStatus({
        checking: false,
        ok: false,
        message: 'Không kiểm tra được trạng thái GitHub API.',
      });
      if (showToast) {
        notify('Không kiểm tra được trạng thái GitHub API.', 'error');
      }
    }
  }, [notify]);

  useEffect(() => {
    if (authenticated && githubConfigured && serverReachable) {
      void checkGitHubStatus(false);
    }
  }, [authenticated, githubConfigured, serverReachable, checkGitHubStatus]);

  // Poll new bookings count silently every 30s while authenticated
  useEffect(() => {
    if (!authenticated || !serverReachable) return;
    let cancelled = false;
    const fetchNewCount = async () => {
      try {
        const res = await fetch('/api/bookings?status=new', {
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.counts) {
          setNewBookingsCount(Number(data.counts.new) || 0);
        }
      } catch {
        // silent poll
      }
    };
    fetchNewCount();
    const interval = setInterval(fetchNewCount, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [authenticated, serverReachable]);

  const updateDraft = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  }, []);

  const handleSave = useCallback(async () => {
    // Validation
    if (!draft.i18n.VN.hero.titleTop.trim()) {
      notify('Tiêu đề Hero (Tiếng Việt) không được để trống.', 'error');
      return;
    }

    setSaving(true);
    try {
      if ((storageWritable || githubConfigured) && serverReachable) {
        const res = await fetch('/api/content', {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify(draft),
        });
        if (res.status === 503) {
          setStorageWritable(false);
          throw new Error('READ_ONLY_STORAGE');
        }
        if (res.status === 401) {
          setAuthenticated(false);
          notify('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'error');
          return;
        }
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error || 'Lưu thất bại.');
        }
        const rawSaved = (await res.json()) as SiteContent & {
          _sync?: {
            mode?: string;
            committed?: boolean;
            commitSha?: string;
            commitUrl?: string;
            removedMedia?: string[];
          };
        };
        const syncMeta = rawSaved._sync;
        const saved = { ...rawSaved } as SiteContent & { _sync?: unknown };
        delete saved._sync;

        setContent(saved);
        setDraft(structuredClone(saved));
        setDirty(false);
        try {
          localStorage.setItem(LOCAL_CONTENT_FALLBACK_KEY, JSON.stringify(saved));
        } catch {
          // ignore
        }
        const removedCount = syncMeta?.removedMedia?.length || 0;
        if (syncMeta?.mode === 'github' && syncMeta.committed) {
          setLastCommitInfo({ sha: syncMeta.commitSha, url: syncMeta.commitUrl });
          const shortSha = syncMeta.commitSha ? syncMeta.commitSha.slice(0, 7) : '';
          notify(
            `Đã lưu & đẩy trực tiếp lên GitHub${shortSha ? ` (${shortSha})` : ''}${
              removedCount > 0 ? `, đồng thời xóa ${removedCount} ảnh cũ đã thay thế` : ''
            }! Vercel sẽ tự động đồng bộ.`
          );
        } else {
          notify(
            removedCount > 0
              ? `Đã lưu thay đổi lên máy chủ & xóa ${removedCount} ảnh cũ đã thay thế!`
              : 'Đã lưu thay đổi lên máy chủ! Giao diện công khai đã được cập nhật.'
          );
        }
      } else {
        // localStorage fallback
        const localSaved: SiteContent = {
          ...draft,
          meta: {
            lastSaved: new Date().toISOString(),
            version: (draft.meta?.version || 1) + 1,
          },
        };
        localStorage.setItem(LOCAL_CONTENT_FALLBACK_KEY, JSON.stringify(localSaved));
        setContent(localSaved);
        setDraft(structuredClone(localSaved));
        setDirty(false);
        notify('Đã lưu tạm thay đổi vào trình duyệt (localStorage).');
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'READ_ONLY_STORAGE') {
        const localSaved: SiteContent = {
          ...draft,
          meta: { lastSaved: new Date().toISOString(), version: (draft.meta?.version || 1) + 1 },
        };
        localStorage.setItem(LOCAL_CONTENT_FALLBACK_KEY, JSON.stringify(localSaved));
        setContent(localSaved);
        setDirty(false);
        notify('Máy chủ chỉ đọc – thay đổi đã được lưu vào trình duyệt (localStorage).');
      } else {
        notify(err instanceof Error ? err.message : 'Lỗi khi lưu nội dung.', 'error');
      }
    } finally {
      setSaving(false);
    }
  }, [draft, githubConfigured, notify, serverReachable, setContent, storageWritable]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (authenticated) {
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authenticated, handleSave]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || 'Đăng nhập thất bại.');
        return;
      }
      setAuthenticated(true);
      setPassword('');
      await refreshContent();
    } catch {
      setLoginError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
    } catch {
      // ignore
    }
    setAuthenticated(false);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `halmaek-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã tải xuống bản sao lưu JSON.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteContent;
      if (!parsed?.i18n || !parsed?.media) {
        notify('Tệp JSON sao lưu không đúng định dạng Halmaek.', 'error');
        return;
      }
      setDraft(parsed);
      setDirty(true);
      notify('Đã nạp dữ liệu sao lưu. Nhấn Lưu để áp dụng.');
    } catch {
      notify('Không thể đọc tệp JSON.', 'error');
    }
    e.target.value = '';
  };

  const handleResetDefaults = async () => {
    try {
      if ((storageWritable || githubConfigured) && serverReachable) {
        const res = await fetch('/api/content/reset', {
          method: 'POST',
          credentials: 'include',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (res.ok) {
          const rawReset = (await res.json()) as SiteContent & { _sync?: unknown };
          delete rawReset._sync;
          setContent(rawReset);
          setDraft(structuredClone(rawReset));
          setDirty(false);
          setConfirmResetOpen(false);
          notify('Đã khôi phục toàn bộ dữ liệu về mặc định.');
          return;
        }
      }
      const defaults = createDefaultContent();
      localStorage.removeItem(LOCAL_CONTENT_FALLBACK_KEY);
      setContent(defaults);
      setDraft(structuredClone(defaults));
      setDirty(false);
      setConfirmResetOpen(false);
      notify('Đã khôi phục dữ liệu mặc định.');
    } catch {
      notify('Khôi phục thất bại.', 'error');
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center text-sm">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  // Login Screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] bg-[#141414] border border-white/15 rounded-[12px] overflow-hidden shadow-2xl">
          <div className="h-1.5 bg-[#E60012]" />
          <div className="p-7 space-y-5">
            <div className="flex flex-col items-center text-center">
              <div className="bg-white rounded-[8px] px-4 py-2 mb-4 shadow">
                <img
                  src={content.media.logo || MEDIA_ASSETS.logo}
                  alt="Halmaek Logo"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <h1 className="font-display font-black text-xl uppercase tracking-tight">
                Quản trị nội dung Halmaek
              </h1>
              <p className="text-xs text-[#9A9A9A] mt-1">
                Khu vực dành riêng cho quản trị viên hệ thống
              </p>
            </div>

            {usingDefaultPassword && (
              <div className="bg-amber-500/15 border border-amber-500/40 rounded-[8px] p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Cảnh báo: Đang sử dụng mật khẩu mặc định vì chưa cấu hình biến môi trường{' '}
                  <code className="font-mono text-white">ADMIN_PASSWORD</code>. Vui lòng thiết lập
                  mật khẩu mạnh trước khi vận hành chính thức.
                </span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#D4D4D4] mb-1.5">
                  Mật khẩu quản trị
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8E8E8E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    autoFocus
                    className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {loginError && <p className="text-xs text-[#E60012] font-medium">{loginError}</p>}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white font-display font-bold text-xs uppercase tracking-wider py-3 rounded-[6px] transition-colors cursor-pointer"
              >
                {loggingIn ? 'Đang xác thực...' : 'Đăng nhập'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const navTabs: { key: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'dashboard', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      key: 'bookings',
      label: 'Đặt bàn',
      icon: <CalendarCheck className="w-4 h-4" />,
      badge: newBookingsCount > 0 ? newBookingsCount : undefined,
    },
    { key: 'floorplan', label: 'Sơ đồ bàn', icon: <MapIcon className="w-4 h-4" /> },
    { key: 'bookingPage', label: 'Trang Đặt bàn', icon: <ClipboardList className="w-4 h-4" /> },
    { key: 'home', label: 'Trang chủ', icon: <Home className="w-4 h-4" /> },
    { key: 'menu', label: 'Trang Menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { key: 'brand', label: 'Trang Thương hiệu', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'settings', label: 'Cài đặt & SEO', icon: <Settings className="w-4 h-4" /> },
    { key: 'media', label: 'Thư viện Media', icon: <ImageIcon className="w-4 h-4" /> },
  ];

  const isLocalOnly = (!storageWritable && !githubConfigured) || !serverReachable;
  const mediaSlotCount = Object.keys(draft.media).length;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-body flex">
      {/* Sidebar Desktop + Mobile Drawer */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#111111] border-r border-white/10 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="bg-white rounded-[6px] px-2.5 py-1">
              <img
                src={draft.media.logo || MEDIA_ASSETS.logo}
                alt="Halmaek"
                className="h-7 w-auto object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-[#B8B8B8] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navTabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[7px] text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E60012] text-white'
                      : 'text-[#B8B8B8] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-black tabular-nums ${
                        active ? 'bg-black/30 text-white' : 'bg-[#E60012] text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2.5 rounded-[6px] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Xem website</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-transparent hover:bg-[#E60012]/20 border border-white/10 text-[#CCCCCC] hover:text-white text-xs font-semibold py-2 rounded-[6px] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Save Bar */}
        <header className="sticky top-0 z-40 bg-[#121212]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-[6px] bg-white/5 text-white"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-bold text-sm sm:text-base text-white">
                {navTabs.find((t) => t.key === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-[#8E8E8E]">
                Nhấn <kbd className="px-1 py-0.5 bg-white/10 rounded text-[10px]">Ctrl+S</kbd> để lưu nhanh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {dirty && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Chưa lưu thay đổi</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5 rounded-[6px] shadow-lg transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
          </div>
        </header>

        {/* Read-only / Offline Fallback Banner */}
        {isLocalOnly && (
          <div className="bg-amber-500/15 border-b border-amber-500/40 px-4 sm:px-6 py-2.5 text-xs text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {apiUnavailableReason
                ? `API máy chủ chưa phản hồi (${apiUnavailableReason}) – thay đổi hiện chỉ lưu trên trình duyệt này (localStorage). Hãy dùng Export JSON để sao lưu hoặc kiểm tra lại deployment trên Vercel.`
                : onVercel && !githubConfigured
                ? 'Đang chạy trên Vercel nhưng chưa có GITHUB_TOKEN trong Environment Variables. Thay đổi & ảnh tải lên hiện chỉ lưu tạm trong trình duyệt (localStorage).'
                : 'Bộ nhớ máy chủ không khả dụng – thay đổi chỉ được lưu trên trình duyệt này (localStorage). Hãy dùng Export JSON để sao lưu.'}
            </span>
          </div>
        )}

        {/* Active Tab View */}
        <div className="p-4 sm:p-6 max-w-[1100px] w-full mx-auto pb-20">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {onVercel && !githubConfigured && (
                <div className="bg-amber-500/10 border border-amber-500/40 rounded-[10px] p-4 space-y-2 text-xs text-amber-100">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Hướng dẫn bật tự động lưu &amp; thay thế ảnh lên GitHub trên Vercel</span>
                  </div>
                  <p className="text-amber-200/90 leading-relaxed">
                    Hệ thống Vercel dùng ổ đĩa chỉ đọc. Để khi chỉnh sửa hoặc thay ảnh tại{' '}
                    <code className="text-white">/admin</code> tự động cập nhật thẳng vào GitHub và
                    thay thế ảnh cũ trên Vercel, hãy vào{' '}
                    <strong>Vercel Dashboard → Settings → Environment Variables</strong> và thêm:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-amber-200/90">
                    <li>
                      <code className="text-white font-semibold">GITHUB_TOKEN</code>: Fine-grained
                      Personal Access Token có quyền{' '}
                      <strong>Contents: Read and write</strong> cho repo{' '}
                      <code className="text-white">{githubRepoLabel || 'yeokjeon'}</code>
                    </li>
                    <li>
                      <code className="text-white font-semibold">ADMIN_PASSWORD</code>: Mật khẩu
                      đăng nhập trang <code className="text-white">/admin</code>
                    </li>
                    <li>
                      (Tuỳ chọn — tự nhận diện từ Vercel Git):{' '}
                      <code className="text-white">GITHUB_OWNER</code>,{' '}
                      <code className="text-white">GITHUB_REPO</code>,{' '}
                      <code className="text-white">GITHUB_BRANCH={githubBranch}</code>
                    </li>
                  </ul>
                  <p className="text-amber-200/80">
                    Sau khi lưu Environment Variables, hãy nhấn <strong>Redeploy</strong> bản build
                    mới nhất trên Vercel để kích hoạt.
                  </p>
                </div>
              )}

              {githubConfigured && (
                <div
                  className={`rounded-[10px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
                    githubStatus?.ok === false
                      ? 'bg-[#2A0B0E] border-[#E60012]/60'
                      : 'bg-emerald-500/10 border-emerald-500/35'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs text-emerald-200">
                    {githubStatus?.ok === false ? (
                      <AlertTriangle className="w-4 h-4 text-[#E60012] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold text-white">
                        {githubStatus?.ok === false
                          ? `Lỗi kết nối GitHub (${githubRepoLabel} · nhánh ${githubBranch})`
                          : `Đồng bộ trực tiếp GitHub: Đã kết nối (${githubRepoLabel} · nhánh ${githubBranch})`}
                      </p>
                      <p
                        className={`mt-0.5 ${
                          githubStatus?.ok === false ? 'text-rose-200' : 'text-emerald-200/80'
                        }`}
                      >
                        {githubStatus?.ok === false
                          ? githubStatus.message
                          : 'Ảnh mới tải lên được lưu vào `public/uploads/` trên GitHub; khi nhấn Lưu thay đổi, `data/content.json` sẽ cập nhật và tự động xóa ảnh cũ đã thay thế.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void checkGitHubStatus(true)}
                      disabled={githubStatus?.checking}
                      className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-60 text-white text-[11px] font-bold px-3 py-1.5 rounded-[6px] cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${githubStatus?.checking ? 'animate-spin' : ''}`}
                      />
                      <span>Kiểm tra kết nối</span>
                    </button>
                    {lastCommitInfo?.url && (
                      <a
                        href={lastCommitInfo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 text-[11px] font-bold px-3 py-1.5 rounded-[6px]"
                      >
                        <span>Commit {lastCommitInfo.sha?.slice(0, 7)}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#141414] border border-white/10 rounded-[10px] p-5">
                  <p className="text-xs text-[#9A9A9A]">Tổng số món trong Menu</p>
                  <p className="font-display font-black text-3xl text-white mt-1 tabular-nums">
                    {draft.dishes.length}
                  </p>
                </div>
                <div className="bg-[#141414] border border-white/10 rounded-[10px] p-5">
                  <p className="text-xs text-[#9A9A9A]">Vị trí hình ảnh chính</p>
                  <p className="font-display font-black text-3xl text-[#E60012] mt-1 tabular-nums">
                    {mediaSlotCount}
                  </p>
                </div>
                <div className="bg-[#141414] border border-white/10 rounded-[10px] p-5">
                  <p className="text-xs text-[#9A9A9A]">Lần lưu gần nhất</p>
                  <p className="font-bold text-sm text-white mt-2 tabular-nums">
                    {draft.meta.lastSaved
                      ? new Date(draft.meta.lastSaved).toLocaleString('vi-VN')
                      : 'Dữ liệu mặc định ban đầu'}
                  </p>
                </div>
              </div>

              <div className="bg-[#141414] border border-white/10 rounded-[10px] p-5 space-y-4">
                <h2 className="font-bold text-sm uppercase text-white">Công cụ sao lưu & hệ thống</h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-2 bg-[#E60012] hover:bg-[#B3000F] text-white text-xs font-bold px-4 py-2.5 rounded-[6px] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu toàn bộ</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-[6px] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất sao lưu (Export JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-[6px] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Nhập sao lưu (Import JSON)</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={handleImportFile}
                  />

                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="inline-flex items-center gap-2 bg-transparent border border-[#E60012]/50 hover:bg-[#E60012]/20 text-[#FF8A93] text-xs font-bold px-4 py-2.5 rounded-[6px] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi phục mặc định</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <AdminBookingsTab
              draft={draft}
              onNotify={notify}
              onCountsChange={setNewBookingsCount}
            />
          )}

          {activeTab === 'floorplan' && (
            <AdminTableMapperTab
              draft={draft}
              updateDraft={updateDraft}
              onNotify={notify}
              serverStorageWritable={!isLocalOnly}
              onSaveAll={handleSave}
              saving={saving}
            />
          )}

          {activeTab === 'bookingPage' && (
            <AdminBookingPageTab draft={draft} updateDraft={updateDraft} />
          )}

          {activeTab === 'home' && (
            <AdminHomeTab
              draft={draft}
              updateDraft={updateDraft}
              onNotify={notify}
              serverStorageWritable={!isLocalOnly}
            />
          )}

          {activeTab === 'menu' && (
            <AdminMenuTab
              draft={draft}
              updateDraft={updateDraft}
              onNotify={notify}
              serverStorageWritable={!isLocalOnly}
            />
          )}

          {activeTab === 'brand' && (
            <AdminBrandTab
              draft={draft}
              updateDraft={updateDraft}
              onNotify={notify}
              serverStorageWritable={!isLocalOnly}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettingsTab
              draft={draft}
              updateDraft={updateDraft}
              onNotify={notify}
              serverStorageWritable={!isLocalOnly}
            />
          )}

          {activeTab === 'media' && (
            <AdminMediaLibrary
              onNotify={notify}
              serverStorageWritable={!isLocalOnly}
            />
          )}
        </div>
      </div>

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-[400px] bg-[#161616] border border-white/15 rounded-[12px] p-6 space-y-4">
            <h3 className="font-bold text-base text-white">Xác nhận khôi phục mặc định?</h3>
            <p className="text-xs text-[#B8B8B8] leading-relaxed">
              Thao tác này sẽ đưa toàn bộ chữ, danh sách món ăn và đường dẫn ảnh về bản gốc ban
              đầu. Bạn nên xuất bản sao lưu JSON trước khi thực hiện.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-[6px] bg-white/10 text-xs font-bold text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-4 py-2 rounded-[6px] bg-[#E60012] text-xs font-bold text-white cursor-pointer"
              >
                Khôi phục ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-[120] space-y-2 max-w-[340px]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-2 px-4 py-3 rounded-[8px] shadow-2xl border text-xs font-semibold ${
              toast.type === 'error'
                ? 'bg-[#2A0B0E] border-[#E60012] text-white'
                : 'bg-[#122219] border-emerald-500/50 text-emerald-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-[#E60012] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
