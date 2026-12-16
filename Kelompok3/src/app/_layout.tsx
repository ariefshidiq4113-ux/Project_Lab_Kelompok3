import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from "react-native";

import "@/global.css";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { Text, TextInput } from 'react-native';

// Nonaktifkan font scaling sistem secara global agar teks tidak terpotong di halaman User maupun Admin
const TextAny = Text as any;
if (TextAny.defaultProps == null) {
  TextAny.defaultProps = {};
}
TextAny.defaultProps.allowFontScaling = false;

const TextInputAny = TextInput as any;
if (TextInputAny.defaultProps == null) {
  TextInputAny.defaultProps = {};
}
TextInputAny.defaultProps.allowFontScaling = false;

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // <-- 2. Tambahkan blok useEffect ini
  useEffect(() => {
    // Sembunyikan splash screen native setelah root layout dimuat
    SplashScreen.hideAsync();
  }, []);

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="beranda" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register-face" options={{ headerShown: false }} />
        <Stack.Screen
          name="presensi-tercatat"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="presensi-ditolak"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="kegiatan" options={{ headerShown: false }} />
        <Stack.Screen name="detail-kegiatan" options={{ headerShown: false }} />
        <Stack.Screen name="riwayat" options={{ headerShown: false }} />
        <Stack.Screen name="profil" options={{ headerShown: false }} />
        <Stack.Screen name="ubah-password" options={{ headerShown: false }} />
        <Stack.Screen name="notifikasi" options={{ headerShown: false }} />
        <Stack.Screen
          name="notifikasi-detail"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="presensi" options={{ headerShown: false }} />
        <Stack.Screen name="explore" options={{ headerShown: false }} />
        <Stack.Screen name="anggota_admin" options={{ headerShown: false }} />
        <Stack.Screen name="kegiatan_admin" options={{ headerShown: false }} />
        <Stack.Screen name="presensi_admin" options={{ headerShown: false }} />
        <Stack.Screen name="rekap_admin" options={{ headerShown: false }} />
        <Stack.Screen name="profil_admin" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
