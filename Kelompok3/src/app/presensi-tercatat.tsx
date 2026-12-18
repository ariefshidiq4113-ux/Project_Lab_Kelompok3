import { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText as Text } from '@/components/app-text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { apiFetch } from '@/constants/api';
import { getToken } from '@/services/auth.service';

const PRIMARY = '#1A237E';
const TEAL = '#26C6B0';

function formatWaktuWIB(isoOrTime?: string): string {
  if (!isoOrTime) {
    return new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';
  }

  const parsed = new Date(isoOrTime);
  if (!Number.isNaN(parsed.getTime())) {
    const jam = parsed.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${jam} WIB`;
  }

  return isoOrTime;
}

export default function PresensiTercatatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    eventId?: string;
    eventName?: string;
    waktu?: string;
  }>();

  const [kegiatan, setKegiatan] = useState<string>(
    params.eventName ? String(params.eventName) : 'Memuat kegiatan...'
  );
  const [waktu, setWaktu] = useState<string>(
    params.waktu ? formatWaktuWIB(String(params.waktu)) : formatWaktuWIB()
  );

  useEffect(() => {
    let active = true;

    async function syncLatestAttendance() {
      try {
        const token = await getToken();
        if (!token) return;

        const res = await apiFetch('/attendance/my-history', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = await res.json();

        if (!active || !res.ok || !payload?.success || !Array.isArray(payload.data)) {
          return;
        }

        const list = payload.data;
        if (list.length === 0) return;

        const matched = params.eventId
          ? list.find(
              (item: any) =>
                String(item.eventId?.id || item.eventId?._id) === String(params.eventId)
            ) || list[0]
          : list[0];

        if (matched?.eventId?.nama) {
          setKegiatan(matched.eventId.nama);
        }
        if (matched?.waktu) {
          setWaktu(formatWaktuWIB(matched.waktu));
        }
      } catch (err) {
        console.warn('[presensi-tercatat] gagal sinkron riwayat:', err);
      }
    }

    void syncLatestAttendance();
    return () => {
      active = false;
    };
  }, [params.eventId]);

  const handleSelesai = () => {
    router.replace('/beranda' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Success icon */}
        <View style={styles.iconOuterRing}>
          <View style={styles.iconInnerCircle}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Presensi tercatat</Text>

        {/* Detail card */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Kegiatan</Text>
            <Text style={styles.rowValue} numberOfLines={1}>
              {kegiatan}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Waktu</Text>
            <Text style={styles.rowValue}>{waktu}</Text>
          </View>
          <View style={[styles.row, styles.rowLast]}>
            <Text style={styles.rowLabel}>Metode</Text>
            <Text style={styles.rowValue}>Wajah + liveness</Text>
          </View>
        </View>

        {/* CTA button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleSelesai}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Selesai">
          <Text style={styles.buttonText}>Selesai</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 28,
  },

  // Success icon
  iconOuterRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#E0F7F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInnerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: TEAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: PRIMARY,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
  },

  // Title
  title: {
    color: PRIMARY,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },

  // Detail card
  card: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    color: '#6B7280',
    fontSize: 14,
  },
  rowValue: {
    color: PRIMARY,
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },

  // Button
  button: {
    width: '100%',
    backgroundColor: PRIMARY,
    borderRadius: 12,
    paddingVertical: 17,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});