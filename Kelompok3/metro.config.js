const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Hanya blokir folder android/ dan ios/ di root project, bukan yang ada di dalam node_modules
const projectAndroidDir = new RegExp(
  `^${escapeRegExp(path.join(__dirname, "android"))}(?:[\\\\/].*)?$`
);
const projectIosDir = new RegExp(
  `^${escapeRegExp(path.join(__dirname, "ios"))}(?:[\\\\/].*)?$`
);

const existingBlockList = config.resolver.blockList;
config.resolver.assetExts = [...config.resolver.assetExts, "tflite"];
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
config.resolver.blockList = [
  ...config.resolver.blockList,
  new RegExp(`^${escapeRegExp(path.resolve(__dirname, "android"))}(?:[\\\\/].*)?$`),
  new RegExp(`^${escapeRegExp(path.resolve(__dirname, "ios"))}(?:[\\\\/].*)?$`),
];

const windConfig = withNativeWind(config, { input: "./src/global.css" });

// Sanitasi header request agar Metro (Server._processRequest) tidak melempar "Invalid URL"
const originalEnhanceMiddleware = windConfig.server?.enhanceMiddleware;
windConfig.server = {
  ...windConfig.server,
  enhanceMiddleware: (middleware, metroServer) => {
    const inner = originalEnhanceMiddleware
      ? originalEnhanceMiddleware(middleware, metroServer)
      : middleware;

    return (req, res, next) => {
      if (!req.headers.host) {
        req.headers.host = "localhost:8081";
      }
      if (typeof req.headers["x-forwarded-host"] === "string") {
        req.headers["x-forwarded-host"] = req.headers["x-forwarded-host"]
          .split(",")[0]
          .trim();
      }
      if (typeof req.headers["x-forwarded-proto"] === "string") {
        req.headers["x-forwarded-proto"] = req.headers["x-forwarded-proto"]
          .split(",")[0]
          .trim();
      }
      return inner(req, res, next);
    };
  },
};

module.exports = windConfig;
