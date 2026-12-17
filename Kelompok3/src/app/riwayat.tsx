import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText as Text } from '@/components/app-text';

import { HistoryCard } from '@/components/attendance-cards';
import { AttendanceRecord, FilterChips, PageTitle } from '@/components/attendance-ui';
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

      if (!Array.isArray(historyPayload.data)) {
        throw new Error('Respons riwayat presensi tidak valid.');
      }
      const historyList: MyHistoryItem[] = historyPayload.data;

      const recordedById = new Set<string>();
      const recordedByNameDate = new Set<string>();

      const combined: Array<AttendanceRecord & { sortTime: number }> = [];

      for (const item of historyList) {
        const evId = item.eventId?.id || item.eventId?._id;
        const evName = item.eventId?.nama || 'Kegiatan';
        const evDate = item.eventId?.tanggal || item.waktu || '';
        const nameDateKey = getActivityKey(evName, evDate);
        const isPresent = item.status === 'Hadir' || item.status === 'Terlambat';
        const statusLabel =
          item.status === 'Hadir' ||
          item.status === 'Terlambat' ||
          item.status === 'Izin' ||
          item.status === 'Tidak hadir'
            ? item.status
            : 'Tidak hadir';

        if (evId) {
          recordedById.add(String(evId));
        }
        recordedByNameDate.add(nameDateKey);

        combined.push({
          title: evName,
          date: formatTanggal(item.waktu || evDate),
          present: isPresent,
          statusLabel,
          activityId: evId ? String(evId) : undefined,
          sortTime: new Date(item.waktu || evDate || 0).getTime() || 0,
        });
      }

      // Tambahkan kegiatan yang sesi presensinya sudah ditutup sebagai tidak hadir.
      const activityPayload = await activityRes.json().catch(() => null);
      if (
        !activityRes.ok ||
        !activityPayload?.success ||
        !Array.isArray(activityPayload.data)
      ) {
        throw new Error(
          activityPayload?.message || 'Gagal memuat daftar kegiatan untuk riwayat.',
        );
      }

      const activities: ActivityItem[] = activityPayload.data;
      for (const act of activities) {
        if (act.status !== 'selesai') continue;

        const actId = act.id || act._id;
        const nameDateKey = getActivityKey(act.nama, act.tanggal);

        const alreadyRecorded =
          (actId && recordedById.has(String(actId))) ||
          recordedByNameDate.has(nameDateKey);

        if (!alreadyRecorded) {
          combined.push({
            title: act.nama,
            date: formatTanggal(act.tanggal),
            present: false,
            statusLabel: 'Tidak hadir',
            activityId: actId ? String(actId) : undefined,
            sortTime: new Date(act.tanggal || 0).getTime() || 0,
          });
        }
      }

      combined.sort((a, b) => b.sortTime - a.sortTime);
      setRecords(
        combined.map(({ title, date, present, statusLabel, activityId }) => ({
          title,
          date,
          present,
          statusLabel,
          activityId,
        })),
      );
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
      return records.filter(
        (record) => !record.present && record.statusLabel !== 'Izin',
      );
    }

    return records;
  }, [records, filter]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <MainScreen
      activePath="/riwayat"
      compactHeader
      showAvatar={false}
      showStatusIndicator>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchRiwayat(true)}
            tintColor="#101477"
          />
        }>
        <View style={styles.content}>
          <PageTitle>Riwayat presensi</PageTitle>

          <FilterChips
            options={FILTERS}
            selected={filter}
            onSelect={setFilter}
          />

          {/* Loading */}
          {loading && (
            <View style={styles.stateContainer}>
              <ActivityIndicator color="#101477" size="large" />
            </View>
          )}

          {/* Error */}
          {!loading && error && (
            <View style={styles.stateContainer}>
              <Text style={styles.errorText}>
                {error}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void fetchRiwayat()}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                <Text style={styles.retryText}>Coba lagi</Text>
              </Pressable>
            </View>
          )}

          {/* Empty */}
          {!loading && !error && visibleRecords.length === 0 && (
            <View style={styles.stateContainer}>
              <Text style={styles.emptyText}>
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
                  onPress={
                    record.activityId
                      ? () =>
                          router.push({
                            pathname: '/detail-kegiatan',
                            params: {
                              id: record.activityId,
                              title: record.title,
                              date: record.date,
                              state: 'selesai',
                            },
                          })
                      : undefined
                  }
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </MainScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },
  content: {
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  stateContainer: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 40,
  },
  errorText: {
    color: '#C0394F',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyText: {
    color: '#7183A2',
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 44,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#EAF3FA',
  },
  retryText: {
    color: '#101477',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});