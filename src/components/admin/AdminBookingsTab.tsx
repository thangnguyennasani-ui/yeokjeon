import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  RefreshCw,
  Search,
  Phone,
  X,
  Trash2,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  Users,
  MapPin,
  Save,
  UserCheck,
  Mail,
} from 'lucide-react';
import { SiteContent } from '../../data/defaultContent';
import { BlockedTableRecord, BookingRecord, BookingStatus } from '../../types/booking';
import { getHoChiMinhNowClient } from '../../utils/bookingHelpers';
import { FloorPlanPicker } from '../FloorPlanPicker';
import { TRANSLATIONS } from '../../i18n/translations';

interface AdminBookingsTabProps {
  draft: SiteContent;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  onCountsChange?: (newCount: number) => void;
}

const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'Mới',
    badgeClass: 'bg-[#E60012]/20 border-[#E60012]/50 text-[#FF8A93]',
  },
  confirmed: {
    label: 'Đã xác nhận',
    badgeClass: 'bg-sky-500/20 border-sky-400/50 text-sky-300',
  },
  arrived: {
    label: 'Đã đến',
    badgeClass: 'bg-indigo-500/20 border-indigo-400/50 text-indigo-300',
  },
  seated: {
    label: 'Đang ngồi',
    badgeClass: 'bg-amber-500/20 border-amber-400/50 text-amber-300',
  },
  done: {
    label: 'Hoàn thành',
    badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
  },
  cancelled: {
    label: 'Đã hủy',
    badgeClass: 'bg-white/10 border-white/20 text-[#9A9A9A]',
  },
};

function formatCancelReason(reason?: string): string {
  if (!reason) return '';
  if (reason === 'no-show') return 'Quá giờ giữ bàn';
  if (reason === 'customer') return 'Khách tự hủy';
  if (reason === 'admin') return 'Quản trị hủy';
  return reason;
}

const PAGE_SIZE = 15;

export const AdminBookingsTab: React.FC<AdminBookingsTabProps> = ({
  draft,
  onNotify,
  onCountsChange,
}) => {
  const [subView, setSubView] = useState<'list' | 'day' | 'blocked'>('list');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [blockedTables, setBlockedTables] = useState<BlockedTableRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // List Filters
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [floorFilter, setFloorFilter] = useState<'all' | '1' | '2'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');
  const [checkinQuery, setCheckinQuery] = useState('');
  const [page, setPage] = useState(1);

  // Drawer state
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [drawerFloor, setDrawerFloor] = useState<1 | 2>(1);
  const [drawerTableIds, setDrawerTableIds] = useState<string[]>([]);
  const [drawerInternalNote, setDrawerInternalNote] = useState('');
  const [drawerBookedIds, setDrawerBookedIds] = useState<string[]>([]);
  const [drawerSaving, setDrawerSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Day view state
  const [dayDate, setDayDate] = useState(() => getHoChiMinhNowClient().date);
  const [dayFloor, setDayFloor] = useState<1 | 2>(1);
  const [dayFocusedTableId, setDayFocusedTableId] = useState<string | null>(null);

  // Block table form state
  const [blockFloor, setBlockFloor] = useState<1 | 2>(1);
  const [blockTableId, setBlockTableId] = useState('');
  const [blockDate, setBlockDate] = useState(() => getHoChiMinhNowClient().date);
  const [blockFrom, setBlockFrom] = useState('17:00');
  const [blockTo, setBlockTo] = useState('23:00');
  const [blockReason, setBlockReason] = useState('');
  const [blockingBusy, setBlockingBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bkRes, blkRes] = await Promise.all([
        fetch('/api/bookings', { credentials: 'include', cache: 'no-store' }),
        fetch('/api/blocked-tables', { credentials: 'include', cache: 'no-store' }),
      ]);
      if (bkRes.ok) {
        const data = await bkRes.json();
        const list = Array.isArray(data.bookings) ? (data.bookings as BookingRecord[]) : [];
        setBookings(list);
        if (onCountsChange && data.counts) {
          onCountsChange(Number(data.counts.new) || 0);
        }
      }
      if (blkRes.ok) {
        const blkData = await blkRes.json();
        setBlockedTables(
          Array.isArray(blkData.blockedTables)
            ? (blkData.blockedTables as BlockedTableRecord[])
            : []
        );
      }
    } catch {
      onNotify('Không thể tải danh sách đặt bàn.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onCountsChange, onNotify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep default blockTableId valid when switching blockFloor
  useEffect(() => {
    const f = draft.booking.floors.find((fl) => fl.id === blockFloor);
    const first = f?.tables.find((t) => t.active) || f?.tables[0];
    setBlockTableId(first?.id || '');
  }, [blockFloor, draft.booking.floors]);

  // Filtered bookings for list view
  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (dateFrom && b.date < dateFrom) return false;
        if (dateTo && b.date > dateTo) return false;
        if (floorFilter === '1' && b.floor !== 1) return false;
        if (floorFilter === '2' && b.floor !== 2) return false;
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (q) {
          const hay = `${b.code} ${b.name} ${b.phone} ${b.email || ''} ${b.tableNumbers.join(',')} ${b.note}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, dateFrom, dateTo, floorFilter, statusFilter, search]);

  const checkinMatches = useMemo(() => {
    const q = checkinQuery.trim().toLowerCase();
    if (!q) return [];
    const cleanPhoneQ = q.replace(/[\s.-]+/g, '');
    return bookings
      .filter((b) => {
        if (b.status === 'cancelled' || b.status === 'done') return false;
        const codeMatch = b.code.toLowerCase().includes(q);
        const phoneMatch =
          cleanPhoneQ.length >= 3 && b.phone.replace(/[\s.-]+/g, '').toLowerCase().includes(cleanPhoneQ);
        const nameMatch = q.length >= 2 && b.name.toLowerCase().includes(q);
        return codeMatch || phoneMatch || nameMatch;
      })
      .slice(0, 4);
  }, [bookings, checkinQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const pagedBookings = filteredBookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [dateFrom, dateTo, floorFilter, statusFilter, search]);

  const openDrawer = async (b: BookingRecord) => {
    setSelectedBooking(b);
    setDrawerFloor(b.floor);
    setDrawerTableIds(b.tableIds);
    setDrawerInternalNote(b.internalNote || '');
    setConfirmDeleteId(null);

    try {
      const res = await fetch(
        `/api/bookings/availability?date=${encodeURIComponent(b.date)}&time=${encodeURIComponent(
          b.time
        )}&excludeBookingId=${encodeURIComponent(b.id)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        setDrawerBookedIds(Array.isArray(data.bookedTableIds) ? data.bookedTableIds : []);
      }
    } catch {
      setDrawerBookedIds([]);
    }
  };

  const patchBooking = async (
    id: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    setDrawerSaving(true);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Cập nhật thất bại.');
      }
      const updated = data.booking as BookingRecord;
      setBookings((prev) => {
        const nextList = prev.map((item) => (item.id === id ? updated : item));
        if (onCountsChange) {
          onCountsChange(nextList.filter((i) => i.status === 'new').length);
        }
        return nextList;
      });
      if (selectedBooking?.id === id) {
        setSelectedBooking(updated);
        setDrawerFloor(updated.floor);
        setDrawerTableIds(updated.tableIds);
        setDrawerInternalNote(updated.internalNote || '');
      }
      onNotify(successMsg);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi cập nhật.', 'error');
    } finally {
      setDrawerSaving(false);
    }
  };

  const deleteBooking = async (id: string) => {
    setDrawerSaving(true);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (!res.ok) throw new Error('Không thể xóa đơn.');
      setBookings((prev) => {
        const nextList = prev.filter((b) => b.id !== id);
        if (onCountsChange) {
          onCountsChange(nextList.filter((i) => i.status === 'new').length);
        }
        return nextList;
      });
      setSelectedBooking(null);
      setConfirmDeleteId(null);
      onNotify('Đã xóa đơn đặt bàn.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xóa thất bại.', 'error');
    } finally {
      setDrawerSaving(false);
    }
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (dateTo) params.set('dateTo', dateTo);
    if (floorFilter !== 'all') params.set('floor', floorFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    window.location.href = `/api/bookings/export.csv?${params.toString()}`;
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTableId) return;
    setBlockingBusy(true);
    try {
      const res = await fetch('/api/blocked-tables', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          floor: blockFloor,
          tableId: blockTableId,
          date: blockDate,
          fromTime: blockFrom,
          toTime: blockTo,
          reason: blockReason,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Không thể khóa bàn.');
      setBlockedTables((prev) => [data.blockedTable as BlockedTableRecord, ...prev]);
      setBlockReason('');
      onNotify('Đã khóa bàn thành công.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi khóa bàn.', 'error');
    } finally {
      setBlockingBusy(false);
    }
  };

  const handleUnblock = async (id: string) => {
    try {
      const res = await fetch(`/api/blocked-tables/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (!res.ok) throw new Error('Không thể mở khóa bàn.');
      setBlockedTables((prev) => prev.filter((b) => b.id !== id));
      onNotify('Đã mở khóa bàn.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi mở khóa.', 'error');
    }
  };

  const statusCounts = useMemo(
    () => ({
      all: bookings.length,
      new: bookings.filter((b) => b.status === 'new').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      arrived: bookings.filter((b) => b.status === 'arrived').length,
      seated: bookings.filter((b) => b.status === 'seated').length,
      done: bookings.filter((b) => b.status === 'done').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    }),
    [bookings]
  );

  // Day view occupancy helpers
  const dayFloorCfg = draft.booking.floors.find((f) => f.id === dayFloor) || draft.booking.floors[0];
  const dayBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.date === dayDate && b.floor === dayFloor && b.status !== 'cancelled')
        .sort((a, b) => a.time.localeCompare(b.time)),
    [bookings, dayDate, dayFloor]
  );
  const dayBlocked = useMemo(
    () => blockedTables.filter((bl) => bl.date === dayDate && bl.floor === dayFloor),
    [blockedTables, dayDate, dayFloor]
  );

  return (
    <div className="space-y-4">
      {/* Sub-navigation + Refresh + Export CSV */}
      <div className="bg-[#141414] border border-white/10 rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-[#0D0D0D] border border-white/10 rounded-[7px] p-1 gap-1">
          {[
            { id: 'list' as const, label: 'Danh sách đặt bàn' },
            { id: 'day' as const, label: 'Lịch theo ngày' },
            { id: 'blocked' as const, label: `Khóa bàn (${blockedTables.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold transition-colors cursor-pointer ${
                subView === tab.id
                  ? 'bg-[#E60012] text-white'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-2 rounded-[6px] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 bg-emerald-600/80 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-[6px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: BOOKING LIST */}
      {subView === 'list' && (
        <div className="space-y-4">
          {/* Quick Front-Desk Check-in Search Box */}
          <div className="bg-[#161213] border border-[#E60012]/35 rounded-[10px] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#E60012]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Check-in nhanh khi khách đến quán
                </span>
              </div>
              {checkinQuery && (
                <button
                  type="button"
                  onClick={() => setCheckinQuery('')}
                  className="text-[11px] text-[#9A9A9A] hover:text-white cursor-pointer self-start sm:self-auto"
                >
                  Xóa tìm nhanh
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#8E8E8E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={checkinQuery}
                onChange={(e) => setCheckinQuery(e.target.value)}
                placeholder="Nhập Mã đặt bàn (VD: HM-261208-...) hoặc Số điện thoại khách để Check-in Đã đến..."
                className="w-full bg-[#0E0E10] border border-white/15 focus:border-[#E60012] rounded-[7px] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-[#777] focus:outline-none"
              />
            </div>

            {checkinQuery.trim() && (
              <div className="space-y-2">
                {checkinMatches.length === 0 ? (
                  <p className="text-xs text-[#9A9A9A]">
                    Không tìm thấy đơn đang hoạt động khớp với "{checkinQuery}".
                  </p>
                ) : (
                  checkinMatches.map((b) => {
                    const meta = STATUS_META[b.status] || STATUS_META.new;
                    return (
                      <div
                        key={b.id}
                        className="bg-[#1D1D22] border border-white/12 rounded-[8px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-black text-white">{b.code}</span>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-[4px] border text-[10px] font-bold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            <span className="text-[#FF8A93] font-bold">
                              Tầng {b.floor}
                              {b.tableNumbers.length > 0
                                ? ` · Bàn ${b.tableNumbers.join(', ')}`
                                : ''}
                            </span>
                          </div>
                          <p className="text-[#CCCCCC] tabular-nums">
                            <strong className="text-white">{b.name}</strong> · {b.phone} · {b.time}{' '}
                            ({b.date}) · {b.guests} khách
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {(b.status === 'new' || b.status === 'confirmed') && (
                            <button
                              type="button"
                              disabled={drawerSaving}
                              onClick={() =>
                                patchBooking(
                                  b.id,
                                  { status: 'arrived' },
                                  `Đã check-in khách "${b.name}" (${b.code})!`
                                )
                              }
                              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-[6px] cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Check-in Đã đến</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openDrawer(b)}
                            className="px-2.5 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
                          >
                            Mở đơn
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Status Summary Pills */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'all', label: `Tất cả (${statusCounts.all})` },
                { key: 'new', label: `Mới (${statusCounts.new})` },
                { key: 'confirmed', label: `Đã xác nhận (${statusCounts.confirmed})` },
                { key: 'arrived', label: `Đã đến (${statusCounts.arrived})` },
                { key: 'seated', label: `Đang ngồi (${statusCounts.seated})` },
                { key: 'done', label: `Hoàn thành (${statusCounts.done})` },
                { key: 'cancelled', label: `Đã hủy (${statusCounts.cancelled})` },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setStatusFilter(item.key)}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-bold border transition-colors cursor-pointer ${
                  statusFilter === item.key
                    ? 'bg-[#E60012] border-[#E60012] text-white'
                    : 'bg-[#141414] border-white/10 text-[#B8B8B8] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Filter Bar */}
          <div className="bg-[#141414] border border-white/10 rounded-[10px] p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="lg:col-span-2 relative">
              <Search className="w-3.5 h-3.5 text-[#8E8E8E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã, tên khách, SĐT, số bàn..."
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#E60012]"
              />
            </div>

            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="Từ ngày"
              className="bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-xs text-white [color-scheme:dark]"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="Đến ngày"
              className="bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-xs text-white [color-scheme:dark]"
            />

            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value as 'all' | '1' | '2')}
              className="bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-xs text-white"
            >
              <option value="all">Tất cả tầng</option>
              <option value="1">Tầng 1</option>
              <option value="2">Tầng 2</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-[#141414] border border-white/10 rounded-[10px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#1A1A1A] border-b border-white/10 text-[#9A9A9A] uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Mã</th>
                    <th className="py-3 px-4">Giờ đến</th>
                    <th className="py-3 px-4">Tầng & Bàn</th>
                    <th className="py-3 px-4">Khách hàng</th>
                    <th className="py-3 px-4">Khách</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4">Ngày tạo</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {pagedBookings.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-[#8E8E8E]">
                        Chưa có đơn đặt bàn nào phù hợp bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    pagedBookings.map((b) => {
                      const meta = STATUS_META[b.status] || STATUS_META.new;
                      return (
                        <tr
                          key={b.id}
                          onClick={() => openDrawer(b)}
                          className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4 font-display font-bold text-white tabular-nums whitespace-nowrap">
                            {b.code}
                          </td>
                          <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                            <span className="font-bold text-white">{b.time}</span>{' '}
                            <span className="text-[#8E8E8E]">· {b.date}</span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-bold text-[#FF8A93]">Tầng {b.floor}</span>
                            <span className="text-[#CCCCCC]">
                              {b.tableNumbers.length > 0
                                ? ` · Bàn ${b.tableNumbers.join(', ')}`
                                : ' · Chưa chọn'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-white">{b.name}</p>
                            <div className="flex flex-col gap-0.5 mt-0.5">
                              <a
                                href={`tel:${b.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline tabular-nums"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{b.phone}</span>
                              </a>
                              {b.email && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-[#9A9A9A] truncate max-w-[170px]">
                                  <Mail className="w-2.5 h-2.5 shrink-0" />
                                  <span className="truncate">{b.email}</span>
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 tabular-nums font-bold text-white">
                            {b.guests}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex flex-col items-start gap-1">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-[4px] border text-[11px] font-bold ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                              {b.status === 'cancelled' && b.cancelReason && (
                                <span className="text-[10px] text-[#8E8E8E]">
                                  {formatCancelReason(b.cancelReason)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[#8E8E8E] tabular-nums whitespace-nowrap">
                            {new Date(b.createdAt).toLocaleString('vi-VN', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {(b.status === 'new' || b.status === 'confirmed') && (
                                <button
                                  type="button"
                                  disabled={drawerSaving}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    patchBooking(
                                      b.id,
                                      { status: 'arrived' },
                                      `Đã đánh dấu "${b.name}" Đã đến!`
                                    );
                                  }}
                                  className="px-2.5 py-1 rounded-[5px] bg-indigo-600/80 hover:bg-indigo-600 text-white font-semibold cursor-pointer"
                                >
                                  Đã đến
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDrawer(b);
                                }}
                                className="px-2.5 py-1 rounded-[5px] bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
                              >
                                Chi tiết
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-[#B8B8B8]">
                <span>
                  Trang {page} / {totalPages} ({filteredBookings.length} đơn)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="p-1.5 rounded bg-white/10 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="p-1.5 rounded bg-white/10 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: DAY VIEW FLOOR OCCUPANCY */}
      {subView === 'day' && (
        <div className="space-y-4">
          <div className="bg-[#141414] border border-white/10 rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#E60012]" />
                <input
                  type="date"
                  value={dayDate}
                  onChange={(e) => setDayDate(e.target.value)}
                  className="bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-1.5 text-xs text-white [color-scheme:dark]"
                />
              </div>

              <div className="inline-flex bg-[#0D0D0D] border border-white/10 rounded-[6px] p-1 gap-1">
                {([1, 2] as const).map((fid) => (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => {
                      setDayFloor(fid);
                      setDayFocusedTableId(null);
                    }}
                    className={`px-3 py-1 rounded-[5px] text-xs font-bold cursor-pointer ${
                      dayFloor === fid ? 'bg-[#E60012] text-white' : 'text-[#B8B8B8]'
                    }`}
                  >
                    Tầng {fid}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#B8B8B8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500/70 border border-emerald-400 inline-block" />
                <span>Trống cả ngày</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-500/70 border border-amber-400 inline-block" />
                <span>1 lượt đặt</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-600/80 border border-red-400 inline-block" />
                <span>2+ lượt / Đang khóa</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-[#0E0E0E] border border-white/10 rounded-[10px] p-3">
              <div
                style={{
                  aspectRatio:
                    dayFloorCfg?.aspectRatio || (dayFloor === 1 ? '1984 / 1252' : '2300 / 1408'),
                }}
                className="relative w-full rounded-[8px] overflow-hidden bg-black border border-white/15"
              >
                <img
                  src={dayFloorCfg?.image}
                  alt={`Lịch bàn Tầng ${dayFloor}`}
                  className="block w-full h-full object-fill pointer-events-none"
                />
                {dayFloorCfg?.tables
                  .filter((t) => t.active)
                  .map((t) => {
                    const count = dayBookings.filter((b) => b.tableIds.includes(t.id)).length;
                    const isBlk = dayBlocked.some((bl) => bl.tableId === t.id);
                    const colorClass =
                      isBlk || count >= 2
                        ? 'bg-red-600/75 border-red-300 text-white'
                        : count === 1
                        ? 'bg-amber-500/70 border-amber-200 text-black font-black'
                        : 'bg-emerald-500/55 border-emerald-300 text-white';

                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDayFocusedTableId(t.id)}
                        style={{
                          left: `${t.cx}%`,
                          top: `${t.cy}%`,
                          width: `${t.w}%`,
                          height: `${t.h}%`,
                        }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-[4px] border text-[10px] font-display font-bold flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${colorClass} ${
                          dayFocusedTableId === t.id ? 'ring-2 ring-white scale-110 z-20' : 'z-10'
                        }`}
                      >
                        {t.number}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#141414] border border-white/10 rounded-[10px] p-4 space-y-3 max-h-[540px] overflow-y-auto">
              <h3 className="font-bold text-xs uppercase text-white">
                Chi tiết ngày {dayDate} (Tầng {dayFloor})
              </h3>

              {dayFocusedTableId ? (
                (() => {
                  const tbl = dayFloorCfg?.tables.find((t) => t.id === dayFocusedTableId);
                  const tblBookings = dayBookings.filter((b) =>
                    b.tableIds.includes(dayFocusedTableId)
                  );
                  const tblBlocks = dayBlocked.filter((bl) => bl.tableId === dayFocusedTableId);
                  return (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#FF8A93]">
                          Bàn {tbl?.number} ({tbl?.seats} chỗ)
                        </span>
                        <button
                          type="button"
                          onClick={() => setDayFocusedTableId(null)}
                          className="text-[11px] text-[#9A9A9A] hover:text-white cursor-pointer"
                        >
                          Xem cả tầng
                        </button>
                      </div>

                      {tblBookings.length === 0 && tblBlocks.length === 0 && (
                        <p className="text-[#8E8E8E]">Bàn này trống suốt ngày {dayDate}.</p>
                      )}

                      {tblBookings.map((b) => (
                        <div
                          key={b.id}
                          onClick={() => openDrawer(b)}
                          className="bg-[#1C1C1C] border border-white/10 hover:border-[#E60012] rounded-[7px] p-2.5 space-y-1 cursor-pointer"
                        >
                          <div className="flex justify-between">
                            <span className="font-bold text-white tabular-nums">{b.time}</span>
                            <span className="text-[10px] font-bold text-[#FF8A93]">
                              {STATUS_META[b.status].label}
                            </span>
                          </div>
                          <p className="text-[#D4D4D4] font-semibold">
                            {b.name} ({b.guests} khách)
                          </p>
                          <p className="text-[11px] text-[#8E8E8E] tabular-nums">{b.phone}</p>
                        </div>
                      ))}

                      {tblBlocks.map((bl) => (
                        <div
                          key={bl.id}
                          className="bg-red-950/40 border border-red-500/40 rounded-[7px] p-2.5 space-y-1"
                        >
                          <p className="font-bold text-red-300 tabular-nums">
                            Khóa bàn: {bl.fromTime} – {bl.toTime}
                          </p>
                          {bl.reason && <p className="text-[#D4D4D4]">{bl.reason}</p>}
                        </div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-2 text-xs">
                  {dayBookings.length === 0 ? (
                    <p className="text-[#8E8E8E]">Chưa có lượt đặt nào trong ngày này.</p>
                  ) : (
                    dayBookings.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => openDrawer(b)}
                        className="bg-[#1C1C1C] border border-white/10 hover:border-[#E60012] rounded-[7px] p-2.5 space-y-1 cursor-pointer"
                      >
                        <div className="flex justify-between">
                          <span className="font-bold text-white tabular-nums">
                            {b.time} · Bàn {b.tableNumbers.join(', ') || 'Chưa xếp'}
                          </span>
                          <span className="text-[10px] font-bold text-[#FF8A93]">
                            {STATUS_META[b.status].label}
                          </span>
                        </div>
                        <p className="text-[#CCCCCC]">
                          {b.name} · {b.guests} khách
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: BLOCKED TABLES MANAGER */}
      {subView === 'blocked' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleCreateBlock}
            className="lg:col-span-5 bg-[#141414] border border-white/10 rounded-[10px] p-4 space-y-3 text-xs"
          >
            <h3 className="font-bold uppercase text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#E60012]" />
              <span>Khóa bàn bảo trì / Tiệc riêng</span>
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">Tầng</label>
                <select
                  value={blockFloor}
                  onChange={(e) => setBlockFloor(Number(e.target.value) === 2 ? 2 : 1)}
                  className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-white"
                >
                  <option value={1}>Tầng 1</option>
                  <option value={2}>Tầng 2</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">Chọn bàn</label>
                <select
                  value={blockTableId}
                  onChange={(e) => setBlockTableId(e.target.value)}
                  className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-white"
                >
                  {(
                    draft.booking.floors.find((f) => f.id === blockFloor)?.tables || []
                  ).map((t) => (
                    <option key={t.id} value={t.id}>
                      Bàn {t.number} ({t.seats} chỗ)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#9A9A9A] mb-1">Ngày khóa</label>
              <input
                type="date"
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                required
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-white [color-scheme:dark]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">Từ giờ</label>
                <input
                  type="time"
                  value={blockFrom}
                  onChange={(e) => setBlockFrom(e.target.value)}
                  required
                  className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-white [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9A9A9A] mb-1">Đến giờ</label>
                <input
                  type="time"
                  value={blockTo}
                  onChange={(e) => setBlockTo(e.target.value)}
                  required
                  className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-2.5 py-2 text-white [color-scheme:dark]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#9A9A9A] mb-1">Lý do (tùy chọn)</label>
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="VD: Đặt tiệc sinh nhật VIP, bảo trì..."
                className="w-full bg-[#1C1C1C] border border-white/15 rounded-[6px] px-3 py-2 text-white"
              />
            </div>

            <button
              type="submit"
              disabled={blockingBusy}
              className="w-full bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white font-bold py-2.5 rounded-[6px] cursor-pointer"
            >
              {blockingBusy ? 'Đang lưu...' : 'Khóa bàn ngay'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#141414] border border-white/10 rounded-[10px] p-4 space-y-3 text-xs">
            <h3 className="font-bold uppercase text-white">Danh sách bàn đang bị khóa</h3>
            {blockedTables.length === 0 ? (
              <p className="text-[#8E8E8E]">Hiện không có bàn nào đang bị khóa.</p>
            ) : (
              <div className="space-y-2">
                {blockedTables.map((bl) => (
                  <div
                    key={bl.id}
                    className="bg-[#1A1A1A] border border-white/10 rounded-[7px] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-white">
                        Tầng {bl.floor} · Bàn {bl.tableNumber}{' '}
                        <span className="text-[#FF8A93] font-normal tabular-nums">
                          ({bl.date} · {bl.fromTime}–{bl.toTime})
                        </span>
                      </p>
                      {bl.reason && <p className="text-[#9A9A9A]">{bl.reason}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblock(bl.id)}
                      className="inline-flex items-center gap-1 bg-white/10 hover:bg-emerald-600/80 text-white font-bold px-3 py-1.5 rounded-[5px] cursor-pointer shrink-0"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Mở khóa</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROW DETAIL DRAWER */}
      {selectedBooking && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-[560px] h-full bg-[#121212] border-l border-white/15 overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#E60012]">
                  Chi tiết đơn đặt bàn
                </p>
                <h2 className="font-display font-black text-2xl text-white tabular-nums mt-0.5">
                  {selectedBooking.code}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="p-2 rounded-[6px] bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Customer Summary */}
            <div className="bg-[#181818] border border-white/10 rounded-[9px] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Khách hàng:</span>
                <span className="font-bold text-white text-sm">{selectedBooking.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Điện thoại:</span>
                <a
                  href={`tel:${selectedBooking.phone}`}
                  className="inline-flex items-center gap-1 font-bold text-sky-400 hover:underline tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{selectedBooking.phone}</span>
                </a>
              </div>
              {selectedBooking.email && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E8E]">Email:</span>
                  <a
                    href={`mailto:${selectedBooking.email}`}
                    className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#FF8A93] break-all text-right"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0 text-[#E60012]" />
                    <span>{selectedBooking.email}</span>
                  </a>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Thời gian đến:</span>
                <span className="font-bold text-white tabular-nums">
                  {selectedBooking.time} · {selectedBooking.date}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E8E]">Số lượng khách:</span>
                <span className="inline-flex items-center gap-1 font-bold text-white tabular-nums">
                  <Users className="w-3.5 h-3.5 text-[#E60012]" />
                  <span>{selectedBooking.guests} người</span>
                </span>
              </div>
              {selectedBooking.preference && (
                <div className="flex items-center justify-between">
                  <span className="text-[#8E8E8E]">Ưu tiên vị trí:</span>
                  <span className="text-white">{selectedBooking.preference}</span>
                </div>
              )}
              {selectedBooking.status === 'cancelled' && selectedBooking.cancelReason && (
                <div className="flex items-center justify-between">
                  <span className="text-[#8E8E8E]">Lý do hủy:</span>
                  <span className="text-[#FF8A93] font-semibold">
                    {formatCancelReason(selectedBooking.cancelReason)}
                  </span>
                </div>
              )}
              {selectedBooking.note && (
                <div className="pt-2 border-t border-white/10">
                  <span className="text-[#8E8E8E] block mb-1">Ghi chú của khách:</span>
                  <p className="text-[#E0E0E0] bg-black/30 rounded p-2">{selectedBooking.note}</p>
                </div>
              )}
            </div>

            {/* Status Buttons */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-white uppercase">
                Cập nhật trạng thái
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(STATUS_META) as BookingStatus[]).map((st) => {
                  const active = selectedBooking.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      disabled={drawerSaving}
                      onClick={() =>
                        patchBooking(
                          selectedBooking.id,
                          { status: st },
                          `Đã chuyển trạng thái thành "${STATUS_META[st].label}".`
                        )
                      }
                      className={`px-3 py-1.5 rounded-[6px] text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E60012] border-[#E60012] text-white'
                          : 'bg-[#1A1A1A] border-white/15 text-[#B8B8B8] hover:text-white'
                      }`}
                    >
                      {STATUS_META[st].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mini-Map Table Reassignment */}
            <div className="space-y-2.5 bg-[#181818] border border-white/10 rounded-[9px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E60012]" />
                  <span>Xếp lại bàn trên sơ đồ</span>
                </span>
                <button
                  type="button"
                  disabled={drawerSaving}
                  onClick={() =>
                    patchBooking(
                      selectedBooking.id,
                      { floor: drawerFloor, tableIds: drawerTableIds },
                      'Đã lưu vị trí bàn mới cho khách.'
                    )
                  }
                  className="inline-flex items-center gap-1 bg-[#E60012] hover:bg-[#B3000F] text-white text-[11px] font-bold px-3 py-1.5 rounded-[5px] cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  <span>Lưu xếp bàn</span>
                </button>
              </div>

              <FloorPlanPicker
                floors={draft.booking.floors}
                activeFloor={drawerFloor}
                onFloorChange={(fl) => {
                  setDrawerFloor(fl);
                  setDrawerTableIds([]);
                }}
                selectedIdsByFloor={{
                  1: drawerFloor === 1 ? drawerTableIds : [],
                  2: drawerFloor === 2 ? drawerTableIds : [],
                }}
                onToggleTable={(_fl, tbl) => {
                  setDrawerTableIds((prev) =>
                    prev.includes(tbl.id)
                      ? prev.filter((id) => id !== tbl.id)
                      : [...prev, tbl.id]
                  );
                }}
                onApplySuggested={(_fl, ids) => setDrawerTableIds(ids)}
                onRemoveTable={(_fl, tid) =>
                  setDrawerTableIds((prev) => prev.filter((id) => id !== tid))
                }
                bookedTableIds={drawerBookedIds}
                guests={selectedBooking.guests}
                maxTables={10}
                language="VN"
                copy={draft.i18n.VN.bookingPage || TRANSLATIONS.VN.bookingPage}
                compact
              />
            </div>

            {/* Internal Note */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-white uppercase">
                Ghi chú nội bộ (chỉ nhân viên xem)
              </label>
              <textarea
                rows={3}
                value={drawerInternalNote}
                onChange={(e) => setDrawerInternalNote(e.target.value)}
                placeholder="VD: Khách quen, chuẩn bị ghế trẻ em..."
                className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[7px] p-3 text-xs text-white focus:outline-none"
              />
              <button
                type="button"
                disabled={drawerSaving}
                onClick={() =>
                  patchBooking(
                    selectedBooking.id,
                    { internalNote: drawerInternalNote },
                    'Đã lưu ghi chú nội bộ.'
                  )
                }
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-[6px] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Lưu ghi chú</span>
              </button>
            </div>

            {/* Delete Booking */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              {confirmDeleteId === selectedBooking.id ? (
                <div className="flex items-center gap-2 w-full justify-between bg-[#E60012]/15 border border-[#E60012]/40 rounded-[7px] p-3 text-xs">
                  <span className="text-white font-semibold">Xác nhận xóa vĩnh viễn đơn này?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded bg-white/10 text-white font-bold cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={drawerSaving}
                      onClick={() => deleteBooking(selectedBooking.id)}
                      className="px-2.5 py-1 rounded bg-[#E60012] text-white font-bold cursor-pointer"
                    >
                      Xóa ngay
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedBooking.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF8A93] hover:text-[#E60012] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa đơn đặt bàn</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
