const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
config.resolver.assetExts = [...config.resolver.assetExts, "tflite"];
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
config.resolver.blockList = [
  ...config.resolver.blockList,
  new RegExp(`^${escapeRegExp(path.resolve(__dirname, "android"))}(?:[\\\\/].*)?$`),
  new RegExp(`^${escapeRegExp(path.resolve(__dirname, "ios"))}(?:[\\\\/].*)?$`),
];
module.exports = withNativeWind(config, { input: "./src/global.css" });
