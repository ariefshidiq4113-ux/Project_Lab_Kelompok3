import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText as Text } from '@/components/app-text';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AdminTabBar } from '@/components/admin-tab-bar';
import { HimaforHeader } from '@/components/himafor-header';
import { clearSession, getMember, MemberPayload } from '@/services/auth.service';

const COLORS = {
  navy: '#101477',
  text: '#20334F',
  muted: '#7183A2',
  border: '#DCE5F0',
  background: '#F4F7FC',
  danger: '#B42336',
};

export default function ProfilAdminScreen() {
  const router = useRouter();
  const [member, setMember] = useState<MemberPayload | null>(null);
  const [memberError, setMemberError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getMember()
      .then((currentMember) => {
        if (active) setMember(currentMember);
      })
      .catch((error: unknown) => {
        if (active) {
          setMemberError(
            error instanceof Error ? error.message : 'Data admin gagal dimuat.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    try {
      await clearSession();
      router.replace('/login');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Sesi gagal dihapus.';
      Alert.alert('Gagal keluar', message);
    }
  };

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Apakah kamu yakin ingin keluar?')) void logout();
      return;
    }

    Alert.alert('Keluar dari akun', 'Apakah kamu yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => void logout() },
    ]);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <HimaforHeader role="Admin" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <Text style={styles.title}>Profil admin</Text>

          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Feather name="user" size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.name}>{member?.nama ?? 'Administrator'}</Text>
            <Text style={styles.email}>{member?.email ?? 'Akun administrator'}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>Admin</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Informasi akun</Text>
            <InfoRow label="Jabatan" value={member?.jabatan || 'Administrator'} />
            <InfoRow label="Departemen" value={member?.departemen || '-'} />
            {memberError ? <Text style={styles.errorText}>{memberError}</Text> : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keluar dari akun admin"
            onPress={confirmLogout}
            style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}>
            <Feather name="log-out" size={18} color={COLORS.danger} />
            <Text style={styles.logoutText}>Keluar dari akun</Text>
          </Pressable>
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.bottomSafeArea}>
        <AdminTabBar />
      </SafeAreaView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
  },
  inner: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  title: {
    marginBottom: 18,
    color: COLORS.navy,
    fontSize: 26,
    fontWeight: '800',
  },
  profileCard: {
    alignItems: 'center',
    padding: 22,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  avatar: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderRadius: 36,
    backgroundColor: COLORS.navy,
  },
  name: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  email: {
    marginTop: 4,
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  roleBadge: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    marginTop: 12,
    borderRadius: 20,
    backgroundColor: '#EAF3FA',
  },
  roleText: {
    color: COLORS.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  infoCard: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    marginBottom: 8,
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  infoRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F8',
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  infoValue: {
    flexShrink: 1,
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },
  errorText: {
    paddingTop: 8,
    color: COLORS.danger,
    fontSize: 12,
  },
  logoutButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: '#F1C7CD',
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  bottomSafeArea: {
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.75,
  },
});
