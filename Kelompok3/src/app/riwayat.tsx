import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import {
  AttendanceRecord,
  FilterChips,
  HistoryCard,
  PageTitle,
} from '@/components/attendance-ui';
import { MainScreen } from '@/components/main-screen';
import { apiFetch } from '@/constants/api';
import { getToken } from '@/services/auth.service';

// ─── Constants ────────────────────────────────────────────────────────────────
const FILTERS = ['Semua', 'Hadir', 'Tidak hadir'] as const;
type HistoryFilter = (typeof FILTERS)[number];

// ─── Types ────────────────────────────────────────────────────────────────────
interface MyHistoryItem {
  id?: string;
  _id?: string;
  eventId?: {
    id?: string;
    _id?: string;
    nama: string;
    tanggal: string;
  };
  waktu: string;
  status: string;
}

interface ActivityItem {
  id?: string;
  _id?: string;
  nama: string;
  tanggal: string;
  status: 'dibuka' | 'belum' | 'selesai';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatTanggal(isoString: string): string {
  if (!isoString) return 'Tanggal tidak tersedia';
  const parsed = new Date(isoString);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getUTCDate()} ${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()}`;
  }
  return isoString;
}

function getActivityKey(nama: string, tanggal: string): string {
  return `${nama.trim().toLowerCase()}__${formatTanggal(tanggal)}`;
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function RiwayatScreen() {
  const [filter, setFilter] = useState<HistoryFilter>('Semua');
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Fetch dari API ──────────────────────────────────────────────────────────
  const fetchRiwayat = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
      }

      const [historyRes, activityRes] = await Promise.all([
        apiFetch('/attendance/my-history', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        apiFetch('/activities'),
      ]);

      const historyPayload = await historyRes.json();
      if (!historyRes.ok || !historyPayload?.success) {
        throw new Error(historyPayload?.message || 'Gagal memuat riwayat presensi.');
      }

      const historyList: MyHistoryItem[] = Array.isArray(historyPayload.data)
        ? historyPayload.data
        : [];

      const presentById = new Set<string>();
      const presentByNameDate = new Set<string>();
      const recordedById = new Set<string>();
      const recordedByNameDate = new Set<string>();

      const combined: Array<AttendanceRecord & { sortTime: number }> = [];

      for (const item of historyList) {
        const evId = item.eventId?.id || item.eventId?._id;
        const evName = item.eventId?.nama || 'Kegiatan';
        const evDate = item.eventId?.tanggal || item.waktu || '';
        const nameDateKey = getActivityKey(evName, evDate);
        const isPresent = item.status === 'Hadir' || item.status === 'Terlambat';

        if (evId) {
          recordedById.add(String(evId));
          if (isPresent) presentById.add(String(evId));
        }
        recordedByNameDate.add(nameDateKey);
        if (isPresent) presentByNameDate.add(nameDateKey);

        combined.push({
          title: evName,
          date: formatTanggal(item.waktu || evDate),
          present: isPresent,
          sortTime: new Date(evDate || item.waktu || 0).getTime() || 0,
        });
      }

      // Gabungkan seluruh kegiatan (sebelum, hari ini, dan sesudah hari ini) dari /activities
      const activityPayload = await activityRes.json().catch(() => null);
      if (activityRes.ok && activityPayload?.success && Array.isArray(activityPayload.data)) {
        const activities: ActivityItem[] = activityPayload.data;

        for (const act of activities) {
          const actId = act.id || act._id;
          const nameDateKey = getActivityKey(act.nama, act.tanggal);

          const alreadyRecorded =
            (actId && recordedById.has(String(actId))) ||
            recordedByNameDate.has(nameDateKey);

          if (!alreadyRecorded) {
            const isPresent =
              (actId && presentById.has(String(actId))) ||
              presentByNameDate.has(nameDateKey);

            combined.push({
              title: act.nama,
              date: formatTanggal(act.tanggal),
              present: Boolean(isPresent),
              sortTime: new Date(act.tanggal || 0).getTime() || 0,
            });
          }
        }
      }

      combined.sort((a, b) => b.sortTime - a.sortTime);
      setRecords(combined.map(({ title, date, present }) => ({ title, date, present })));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat riwayat presensi.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ── Reload setiap kali tab Riwayat dibuka ───────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      void fetchRiwayat();
    }, [fetchRiwayat]),
  );

  // ── Filter ──────────────────────────────────────────────────────────────────
  const visibleRecords = useMemo(() => {
    if (filter === 'Hadir') {
      return records.filter((record) => record.present);
    }

    if (filter === 'Tidak hadir') {
      return records.filter((record) => !record.present);
    }

    return records;
  }, [records, filter]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <MainScreen activePath="/riwayat">
      <ScrollView
        className="flex-1 bg-surface"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchRiwayat(true)}
            tintColor="#101477"
          />
        }
      >
        <View className="pt-[22px] px-5 pb-6">
          <PageTitle>Riwayat presensi</PageTitle>

          <FilterChips
            options={FILTERS}
            selected={filter}
            onSelect={setFilter}
          />

          {/* Loading */}
          {loading && (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <ActivityIndicator color="#101477" size="large" />
            </View>
          )}

          {/* Error */}
          {!loading && error && (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <Text
                style={{
                  color: '#C0394F',
                  fontSize: 14,
                  textAlign: 'center',
                }}
              >
                {error}
              </Text>
            </View>
          )}

          {/* Empty */}
          {!loading && !error && visibleRecords.length === 0 && (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <Text style={{ color: '#7183A2', fontSize: 14 }}>
                Belum ada riwayat presensi.
              </Text>
            </View>
          )}

          {/* Data */}
          {!loading && !error && (
            <View>
              {visibleRecords.map((record, index) => (
                <HistoryCard
                  key={`${record.title}-${record.present}-${index}`}
                  record={record}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </MainScreen>
  );
}