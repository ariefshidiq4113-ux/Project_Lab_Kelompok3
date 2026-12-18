import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Text, TextInput, useColorScheme } from "react-native";

import "@/global.css";

import { AnimatedSplashOverlay } from "@/components/animated-icon";

// Kunci font scaling & paksa default font TTF aplikasi secara global
if ((Text as any).defaultProps == null) {
  (Text as any).defaultProps = {};
}
(Text as any).defaultProps.allowFontScaling = false;
(Text as any).defaultProps.maxFontSizeMultiplier = 1;
(Text as any).defaultProps.style = {
  fontFamily: "PlusJakartaSans_400Regular",
  includeFontPadding: false,
};

if ((TextInput as any).defaultProps == null) {
  (TextInput as any).defaultProps = {};
}
(TextInput as any).defaultProps.allowFontScaling = false;
(TextInput as any).defaultProps.maxFontSizeMultiplier = 1;
(TextInput as any).defaultProps.style = {
  fontFamily: "PlusJakartaSans_400Regular",
  includeFontPadding: false,
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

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