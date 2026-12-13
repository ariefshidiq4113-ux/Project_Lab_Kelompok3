import { Feather } from '@expo/vector-icons';
import { type Href, usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const TABS = [
  { label: 'Presensi', icon: 'clipboard', route: '/presensi_admin' },
  { label: 'Kegiatan', icon: 'calendar', route: '/kegiatan_admin' },
  { label: 'Anggota', icon: 'users', route: '/anggota_admin' },
  { label: 'Rekap', icon: 'bar-chart-2', route: '/rekap_admin' },
  { label: 'Profil', icon: 'user', route: '/profil_admin' as Href },
] as const;

export function AdminTabBar() {
  const router = useRouter();
  const pathname = usePathname().toLowerCase();

  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const active = pathname === String(tab.route).toLowerCase();
        return (
          <Pressable
            key={tab.label}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) router.replace(tab.route);
            }}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Feather
                name={tab.icon}
                size={19}
                color={active ? '#101477' : '#7183A2'}
              />
            </View>
            <Text
              numberOfLines={2}
              style={[styles.label, active && styles.labelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#DCE5F0',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    minHeight: 70,
    paddingHorizontal: 6,
    paddingBottom: 4,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 62,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 2,
  },
  iconWrap: {
    width: 42,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  iconWrapActive: {
    backgroundColor: '#EAF3FA',
  },
  label: {
    maxWidth: '100%',
    color: '#7183A2',
    fontSize: 9,
    lineHeight: 12,
    textAlign: 'center',
    includeFontPadding: false,
  },
  labelActive: {
    color: '#101477',
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
});
