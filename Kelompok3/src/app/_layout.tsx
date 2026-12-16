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
import { StyleSheet, Text, TextInput, useColorScheme } from "react-native";

import "@/global.css";

import { AnimatedSplashOverlay } from "@/components/animated-icon";

// Patch global untuk React 19 + React Native 0.88 (Fabric) + NativeWind v4
// Memaksa semua <Text> dan <TextInput> memakai font TTF aplikasi agar tidak terpotong font sistem HP
const defaultTextStyle = StyleSheet.create({
  text: {
    fontFamily: "PlusJakartaSans_400Regular",
    includeFontPadding: false,
  },
});

const patchComponent = (Component: any) => {
  const originalRender = Component.render;
  if (typeof originalRender === "function") {
    Component.render = function (props: any, ref: any) {
      return originalRender.call(
        this,
        {
          ...props,
          allowFontScaling: false,
          style: [defaultTextStyle.text, props?.style],
        },
        ref
      );
    };
    return;
  }

  // Fallback untuk React 19 exotic/functional component
  if (Component.$$typeof && typeof Component.type === "function") {
    const originalType = Component.type;
    Component.type = function (props: any, ref: any) {
      return originalType(
        {
          ...props,
          allowFontScaling: false,
          style: [defaultTextStyle.text, props?.style],
        },
        ref
      );
    };
  }
};

patchComponent(Text);
patchComponent(TextInput);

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