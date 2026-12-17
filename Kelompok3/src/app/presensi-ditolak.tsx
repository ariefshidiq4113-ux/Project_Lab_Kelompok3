import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '@/components/app-text';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HimaforHeader } from '@/components/himafor-header';

export default function PresensiDitolakScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    reason?: string | string[];
    eventId?: string | string[];
    eventName?: string | string[];
  }>();

  const reason = Array.isArray(params.reason) ? params.reason[0] : params.reason;
  const eventId = Array.isArray(params.eventId) ? params.eventId[0] : params.eventId;
  const eventName = Array.isArray(params.eventName)
    ? params.eventName[0]
    : params.eventName;

  const retryAttendance = () => {
    if (!eventId) {
      router.replace('/kegiatan');
      return;
    }

    router.replace({
      pathname: '/presensi',
      params: { eventId, eventName: eventName ?? '' },
    });
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.app}>
        <HimaforHeader compact showAvatar={false} showStatusIndicator />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={styles.message}>
            <View style={styles.iconOuter}>
              <View style={styles.iconInner}>
                <Feather name="x" size={29} color="#101477" />
              </View>
            </View>
            <Text style={styles.title}>Presensi ditolak</Text>
            <Text style={styles.reason}>
              {reason ||
                'Verifikasi wajah tidak cocok. Pastikan pencahayaan cukup dan wajah terlihat jelas.'}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Coba presensi lagi"
              onPress={retryAttendance}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Feather name="rotate-ccw" size={18} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Coba lagi</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hubungi admin melalui profil"
              onPress={() => router.push('/profil')}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
              <Feather name="message-circle" size={18} color="#101477" />
              <Text style={styles.secondaryButtonText}>Hubungi admin</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  app: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 30,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  message: {
    alignItems: 'center',
  },
  iconOuter: {
    width: 106,
    height: 106,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderRadius: 53,
    backgroundColor: '#EAF2FB',
  },
  iconInner: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#3289D1',
    borderRadius: 36,
    backgroundColor: '#39BFB7',
  },
  title: {
    marginBottom: 12,
    color: '#101477',
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  reason: {
    color: '#7183A2',
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
  },
  primaryButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#101477',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#DCE5F0',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#101477',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
