import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Platform, Text, TextInput, useColorScheme } from "react-native";

import "@/global.css";

import { AnimatedSplashOverlay } from "@/components/animated-icon";

// Override Text.render & TextInput.render (kompatibel dengan React 19 + NativeWind v4)
// 1. Paksa allowFontScaling=false agar ukuran font sistem tidak merusak layout
// 2. Kunci fontFamily Android ke 'sans-serif' (Roboto) agar font tema HP kustom tidak memotong huruf terakhir
const androidDefaultFont = Platform.OS === "android" ? { fontFamily: "sans-serif" } : {};

const oldTextRender = (Text as any).render;
if (typeof oldTextRender === "function") {
  (Text as any).render = function (props: any, ref: any) {
    return oldTextRender.call(
      this,
      {
        ...props,
        allowFontScaling: false,
        style: [{ includeFontPadding: false }, androidDefaultFont, props?.style],
      },
      ref
    );
  };
}

const oldTextInputRender = (TextInput as any).render;
if (typeof oldTextInputRender === "function") {
  (TextInput as any).render = function (props: any, ref: any) {
    return oldTextInputRender.call(
      this,
      {
        ...props,
        allowFontScaling: false,
        style: [{ includeFontPadding: false }, androidDefaultFont, props?.style],
      },
      ref
    );
  };
}

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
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