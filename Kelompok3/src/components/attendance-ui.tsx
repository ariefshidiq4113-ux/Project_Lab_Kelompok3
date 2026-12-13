import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

const COLORS = {
  navy: '#101477',
  muted: '#7183A2',
  border: '#DCE5F0',
};

export function FilterChips<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filters}>
      {options.map((option) => {
        const active = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option)}
            style={[styles.filter, active && styles.filterActive]}>
            <Text style={[styles.filterText, active && styles.filterTextActive]}>{option}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export type Activity = {
  title: string;
  date: string;
  time: string;
  state: 'open' | 'not-open' | 'completed';
  venue?: string;
  agenda?: string;
};

export type AttendanceRecord = {
  title: string;
  date: string;
  present: boolean;
  statusLabel?: 'Hadir' | 'Terlambat' | 'Izin' | 'Tidak hadir';
  activityId?: string;
};

export function PageTitle({ children }: { children: string }) {
  return <Text style={styles.pageTitle}>{children}</Text>;
}

const styles = StyleSheet.create({
  pageTitle: {
    color: COLORS.navy,
    fontSize: 27,
    fontWeight: '800',
    lineHeight: 34,
    marginBottom: 20,
  },
  filters: {
    gap: 8,
    paddingBottom: 24,
  },
  filter: {
    height: 34,
    paddingHorizontal: 15,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  filterActive: {
    borderColor: COLORS.navy,
    backgroundColor: COLORS.navy,
  },
  filterText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
