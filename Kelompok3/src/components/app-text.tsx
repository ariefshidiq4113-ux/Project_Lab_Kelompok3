import React from "react";
import { StyleSheet, Text, TextProps } from "react-native";

export function AppText({ style, ...props }: TextProps) {
  return (
    <Text
      allowFontScaling={false}
      maxFontSizeMultiplier={1}
      {...props}
      style={[styles.base, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: "PlusJakartaSans_400Regular",
    includeFontPadding: false,
  },
});