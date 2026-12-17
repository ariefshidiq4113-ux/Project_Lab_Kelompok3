/**
 * rekapfix.tsx
 * ---------------------------------------------------------------------------
 * Halaman "Rekap" (Admin) — HIMAFOR Attendance System
 *
 * Fitur:
 *  - Filter rekap: dropdown "Kegiatan" dan "Periode" (bottom-sheet picker)
 *  - Ringkasan kehadiran (Hadir / Terlambat / Tidak hadir / Persentase)
 *  - Rekap per anggota (Hadir / Terlambat / Tidak hadir / Persentase)
 *  - Tombol Ekspor Excel & PDF terhubung ke helper export
 *  - Scroll + pull-to-refresh, empty state saat tidak ada kegiatan di periode
 *  - Responsif: 1 kolom (HP) -> 2 kolom (tablet / layar lebar)
 * ---------------------------------------------------------------------------
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { AppText as Text } from "@/components/app-text";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { AdminTabBar } from "@/components/admin-tab-bar";
import { HimaforHeader } from "@/components/himafor-header";
import { API_BASE_URL } from "@/constants/api";
import { exportRekapToExcel, exportRekapToPDF } from "@/utils/exprt-rekaap";
import { useFocusEffect } from "expo-router";

/* ============================== TYPES & DATA ============================== */

interface Member {
  id: string;
  nama: string;
}

interface EventItem {
  id: string;
  nama: string;
  periode: string;
  periodeLabel: string;
}

interface Option {
  value: string;
  label: string;
}

interface MemberRecap {
  member: Member;
  hadir: number;
  terlambat: number;
  tidakHadir: number;
  persen: number;
}

interface Summary {
  totalEvents: number;
  hadir: number;
  terlambat: number;
  tidakHadir: number;
  persen: number;
}

const ALL_EVENTS = "all";
const ALL_PERIODS = "all";
const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function requestApi(path: string): Promise<unknown> {
  if (!API_BASE_URL) throw new Error("EXPO_PUBLIC_API_URL belum dikonfigurasi.");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : `Permintaan gagal (${response.status}).`;
    throw new Error(message);
  }
  return payload;
}

function parseEvent(value: unknown): EventItem {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.nama !== "string" ||
    typeof value.tanggal !== "string"
  ) {
    throw new Error("Format kegiatan dari server tidak valid.");
  }
  const date = new Date(value.tanggal);
  if (Number.isNaN(date.getTime())) throw new Error("Tanggal kegiatan dari server tidak valid.");
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  return {
    id: value.id,
    nama: value.nama,
    periode: `${year}-${String(month + 1).padStart(2, "0")}`,
    periodeLabel: `${MONTHS[month]} ${year}`,
  };
}

function parseRecap(value: unknown): { summary: Summary; memberRecaps: MemberRecap[] } {
  if (
    !isRecord(value) ||
    value.success !== true ||
    !isRecord(value.summary) ||
    !Array.isArray(value.memberRecaps)
  ) {
    throw new Error("Format rekap dari server tidak valid.");
  }
  const summary = value.summary;
  if (
    typeof summary.hadir !== "number" ||
    typeof summary.tidakHadir !== "number" ||
    typeof summary.persen !== "number" ||
    typeof summary.totalEvents !== "number"
  ) {
    throw new Error("Ringkasan kehadiran dari server tidak valid.");
  }
  const memberRecaps = value.memberRecaps.map((entry): MemberRecap => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.member) ||
      typeof entry.member.id !== "string" ||
      typeof entry.member.nama !== "string" ||
      typeof entry.hadir !== "number" ||
      typeof entry.tidakHadir !== "number" ||
      typeof entry.persen !== "number"
    ) {
      throw new Error("Data rekap anggota dari server tidak valid.");
    }
    return {
      member: { id: entry.member.id, nama: entry.member.nama },
      hadir: entry.hadir,
      terlambat: typeof entry.terlambat === "number" ? entry.terlambat : 0,
      tidakHadir: entry.tidakHadir,
      persen: entry.persen,
    };
  });
  return {
    summary: {
      hadir: summary.hadir,
      terlambat: typeof summary.terlambat === "number" ? summary.terlambat : 0,
      tidakHadir: summary.tidakHadir,
      persen: summary.persen,
      totalEvents: summary.totalEvents,
    },
    memberRecaps,
  };
}

/* =============================== SUB-COMPONENTS ============================ */

/* ---------- Dropdown (field + bottom-sheet picker) ---------- */

interface SelectFieldProps {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}

function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-semibold text-[#0A0A6B]">{label}</Text>

      <Pressable
        onPress={() => setOpen(true)}
        className="flex-row items-center justify-between rounded-xl border border-[#E3E8F3] bg-white px-4 py-3.5 active:bg-[#F3F6FC]"
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? ""}`}
      >
        <Text className="flex-1 text-sm text-[#6B7690]" numberOfLines={1}>
          {selected?.label ?? "Pilih"}
        </Text>
        <Feather name="chevron-down" size={18} color="#8A94A6" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable
            onPress={() => {}}
            className="max-h-[70%] w-full self-center rounded-t-3xl bg-white px-5 pb-8 pt-3"
            style={{ maxWidth: 560 }}
          >
            <View className="mb-3 h-1 w-10 self-center rounded-full bg-[#D6DCEA]" />
            <Text className="mb-2 text-base font-bold text-[#0A0A6B]">{label}</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`mb-1 flex-row items-center justify-between rounded-xl px-3 py-3.5 active:bg-[#F3F6FC] ${
                      isSelected ? "bg-[#E8F0FB]" : "bg-transparent"
                    }`}
                  >
                    <Text
                      className={`flex-1 text-sm ${
                        isSelected ? "font-bold text-[#0A0A6B]" : "text-[#3B4560]"
                      }`}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && <Feather name="check" size={18} color="#4387C0" />}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ---------- Kartu ringkasan ---------- */

interface StatCardProps {
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
  value: string;
  valueColor: string;
  label: string;
  valueSize: number;
}

function StatCard({ icon, iconColor, value, valueColor, label, valueSize }: StatCardProps) {
  return (
    <View className="flex-1 rounded-2xl border border-[#E3E8F3] bg-white p-3">
      <Feather name={icon} size={18} color={iconColor} />
      <Text
        className="mt-2 font-bold"
        style={{ fontSize: valueSize, color: valueColor }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      <Text className="mt-1 text-[11px] text-[#6B7690]" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function ExportButton({
  label,
  icon,
  disabled,
  onPress,
}: {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`flex-1 flex-row items-center justify-center rounded-2xl border border-[#E3E8F3] bg-white py-4 ${
        disabled ? "opacity-60" : "active:bg-[#F3F6FC]"
      }`}
      accessibilityRole="button"
    >
      <Feather name={icon} size={16} color="#2F63B0" />
      <Text className="ml-2 text-sm font-semibold text-[#2F63B0]">{label}</Text>
    </Pressable>
  );
}

/* ---------- Kartu rekap per anggota ---------- */

function RecapCard({ item, valueSize }: { item: MemberRecap; valueSize: number }) {
  return (
    <View className="rounded-3xl border border-[#E3E8F3] bg-white p-4">
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center rounded-full bg-[#E8F0FB]">
          <Feather name="user" size={18} color="#4387C0" />
        </View>
        <Text className="ml-3 flex-1 text-[15px] font-bold text-[#0A0A6B]" numberOfLines={1}>
          {item.member.nama}
        </Text>
      </View>

      <View className="my-3 h-px bg-[#EDF0F7]" />

      <View className="flex-row">
        <View className="flex-1">
          <Text className="text-[11px] text-[#6B7690]">Hadir</Text>
          <Text className="mt-1 font-bold text-[#0A0A6B]" style={{ fontSize: valueSize }}>
            {item.hadir}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-[11px] text-[#6B7690]">Terlambat</Text>
          <Text className="mt-1 font-bold text-[#D97706]" style={{ fontSize: valueSize }}>
            {item.terlambat}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-[11px] text-[#6B7690]">Tidak hadir</Text>
          <Text className="mt-1 font-bold text-[#C0394F]" style={{ fontSize: valueSize }}>
            {item.tidakHadir}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-[11px] text-[#6B7690]">Persentase</Text>
          <Text className="mt-1 font-bold text-[#3B82C4]" style={{ fontSize: valueSize }}>
            {item.persen}%
          </Text>
        </View>
      </View>
    </View>
  );
}

function EmptyState() {
  return (
    <View className="items-center rounded-3xl border border-dashed border-[#D6DCF0] bg-white px-6 py-12">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-[#E8F0FB]">
        <Feather name="bar-chart-2" size={24} color="#4387C0" />
      </View>
      <Text className="mt-3 text-base font-semibold text-[#0A0A6B]">Belum ada data rekap</Text>
      <Text className="mt-1 text-center text-xs text-[#6B7690]">
        Tidak ada kegiatan pada periode ini. Pilih periode lain untuk melihat rekap.
      </Text>
    </View>
  );
}

/* ================================== SCREEN ================================= */

export default function RekapFix() {
  const { width } = useWindowDimensions();

  // ---- Responsif ----
  const columns = width >= 768 ? 2 : 1;
  const statSize = width >= 768 ? 26 : width < 360 ? 18 : 20;
  const memberValueSize = width >= 768 ? 20 : width < 360 ? 15 : 17;
  const sidePadding = width >= 768 ? 24 : 20;

  const [periode, setPeriode] = useState<string>(ALL_PERIODS);
  const [kegiatanId, setKegiatanId] = useState<string>(ALL_EVENTS);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<"Excel" | "PDF" | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [memberRecaps, setMemberRecaps] = useState<MemberRecap[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalEvents: 0,
    hadir: 0,
    terlambat: 0,
    tidakHadir: 0,
    persen: 0,
  });

  /* ---------- Opsi filter ---------- */

  const periodOptions: Option[] = useMemo(() => {
    const unique = Array.from(
      new Map(events.map((event) => [event.periode, event.periodeLabel])).entries(),
    );
    return [
      { value: ALL_PERIODS, label: "Semua periode" },
      ...unique.map(([value, label]) => ({ value, label })),
    ];
  }, [events]);

  const eventsInPeriod = useMemo(
    () => (periode === ALL_PERIODS ? events : events.filter((event) => event.periode === periode)),
    [events, periode],
  );

  const eventOptions: Option[] = useMemo(
    () => [
      { value: ALL_EVENTS, label: "Semua kegiatan" },
      ...eventsInPeriod.map((e) => ({ value: e.id, label: e.nama })),
    ],
    [eventsInPeriod],
  );

  /* ---------- Perhitungan rekap ---------- */

  const loadEvents = useCallback(async () => {
    try {
      const payload = await requestApi("/activities");
      if (!isRecord(payload) || payload.success !== true || !Array.isArray(payload.data)) {
        throw new Error("Server tidak mengembalikan daftar kegiatan yang valid.");
      }
      const loadedEvents = payload.data.map(parseEvent);
      setEvents(loadedEvents);
      setKegiatanId((current) =>
        current !== ALL_EVENTS && !loadedEvents.some((event) => event.id === current)
          ? ALL_EVENTS
          : current,
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Gagal memuat kegiatan.");
      throw error;
    }
  }, []);

  const loadRecap = useCallback(async () => {
    const query = new URLSearchParams();
    if (kegiatanId !== ALL_EVENTS) {
      query.set("eventId", kegiatanId);
    } else if (periode !== ALL_PERIODS) {
      query.set("periode", periode);
    }

    const queryString = query.toString();
    const suffix = queryString ? `?${queryString}` : "";
    const result = parseRecap(await requestApi(`/attendance/recap${suffix}`));
    setSummary(result.summary);
    setMemberRecaps(result.memberRecaps);
  }, [kegiatanId, periode]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      await Promise.all([loadEvents(), loadRecap()]);
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Gagal memuat data rekap.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadEvents, loadRecap]);

  useFocusEffect(
  useCallback(() => {
    void refreshData();
  }, [refreshData]),
);

  /* ---------- Aksi ---------- */

  const handlePeriodChange = useCallback((value: string) => {
    setPeriode(value);
    setKegiatanId(ALL_EVENTS);
  }, []);

  const handleExport = useCallback(
    async (type: "Excel" | "PDF") => {
      if (memberRecaps.length === 0 || summary.totalEvents === 0) {
        Alert.alert("Tidak ada data", "Belum ada data rekap untuk diekspor pada filter ini.");
        return;
      }

      const kegiatanLabel =
        eventOptions.find((o) => o.value === kegiatanId)?.label ?? "Semua kegiatan";
      const periodeLabel =
        periodOptions.find((o) => o.value === periode)?.label ?? "Semua periode";

      try {
        setExporting(type);
        const payload = {
          kegiatanLabel,
          periodeLabel,
          summary,
          memberRecaps,
        };

        if (type === "Excel") {
          await exportRekapToExcel(payload);
        } else {
          await exportRekapToPDF(payload);
        }
      } catch (error) {
        Alert.alert(
          `Ekspor ${type} gagal`,
          error instanceof Error ? error.message : `Tidak dapat membuat file ${type}.`,
        );
      } finally {
        setExporting(null);
      }
    },
    [eventOptions, kegiatanId, memberRecaps, periodOptions, periode, summary],
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    void refreshData();
  }, [refreshData]);

  const hasData = summary.totalEvents > 0;

  /* ---------- Render ---------- */

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <HimaforHeader role="Admin" />

      <ScrollView
        className="flex-1 bg-[#F6F8FC]"
        contentContainerStyle={{
          paddingHorizontal: sidePadding,
          paddingTop: 20,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#4387C0" />
        }
      >
        <View className="w-full self-center" style={{ maxWidth: 960 }}>
          {/* Filter rekap */}
          <View className="rounded-3xl border border-[#E3E8F3] bg-white p-4">
            <View className="mb-4 flex-row items-center">
              <Feather name="sliders" size={16} color="#4387C0" />
              <Text className="ml-2 text-[15px] font-bold text-[#0A0A6B]">Filter rekap</Text>
            </View>

            <SelectField
              label="Kegiatan"
              value={kegiatanId}
              options={eventOptions}
              onChange={setKegiatanId}
            />
            <SelectField
              label="Periode"
              value={periode}
              options={periodOptions}
              onChange={handlePeriodChange}
            />
          </View>

          {loading ? (
            <View className="items-center py-12">
              <ActivityIndicator color="#4387C0" />
              <Text className="mt-3 text-sm text-[#6B7690]">Memuat rekap...</Text>
            </View>
          ) : loadError ? (
            <View className="mt-5 items-center rounded-3xl border border-[#E3E8F3] bg-white px-6 py-10">
              <Text className="text-center text-sm text-[#D64545]">{loadError}</Text>
              <Pressable
                onPress={() => {
                  void refreshData();
                }}
                className="mt-4 rounded-xl bg-[#4387C0] px-5 py-2.5"
              >
                <Text className="text-sm font-semibold text-white">Coba lagi</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Ringkasan kehadiran */}
              <Text className="mb-3 mt-6 text-lg font-bold text-[#0A0A6B]">Ringkasan kehadiran</Text>
              <View className="flex-row gap-2">
                <StatCard
                  icon="user-check"
                  iconColor="#2DB5A3"
                  value={`${summary.hadir}`}
                  valueColor="#0A0A6B"
                  label="Hadir"
                  valueSize={statSize}
                />
                <StatCard
                  icon="clock"
                  iconColor="#D97706"
                  value={`${summary.terlambat}`}
                  valueColor="#D97706"
                  label="Terlambat"
                  valueSize={statSize}
                />
                <StatCard
                  icon="user-x"
                  iconColor="#C0394F"
                  value={`${summary.tidakHadir}`}
                  valueColor="#C0394F"
                  label="Tidak hadir"
                  valueSize={statSize}
                />
                <StatCard
                  icon="bar-chart-2"
                  iconColor="#3B82C4"
                  value={`${summary.persen}%`}
                  valueColor="#3B82C4"
                  label="Persentase"
                  valueSize={statSize}
                />
              </View>

              {/* Tombol ekspor */}
              <View className="mt-5 flex-row gap-3">
                <ExportButton
                  label={exporting === "Excel" ? "Memproses..." : "Ekspor Excel"}
                  icon="file-text"
                  disabled={exporting !== null}
                  onPress={() => void handleExport("Excel")}
                />
                <ExportButton
                  label={exporting === "PDF" ? "Memproses..." : "Ekspor PDF"}
                  icon="file"
                  disabled={exporting !== null}
                  onPress={() => void handleExport("PDF")}
                />
              </View>

              {/* Rekap per anggota */}
              <View className="mb-3 mt-6 flex-row items-center justify-between">
                <Text className="text-lg font-bold text-[#0A0A6B]">Rekap per anggota</Text>
                <Text className="text-xs text-[#6B7690]">{memberRecaps.length} anggota</Text>
              </View>

              {!hasData ? (
                <EmptyState />
              ) : (
                <View className="-m-1.5 flex-row flex-wrap">
                  {memberRecaps.map((item) => (
                    <View
                      key={item.member.id}
                      className="p-1.5"
                      style={{ width: `${100 / columns}%` }}
                    >
                      <RecapCard item={item} valueSize={memberValueSize} />
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} className="bg-white">
        <AdminTabBar />
      </SafeAreaView>
    </SafeAreaView>
  );
}