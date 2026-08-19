const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  stream: path.resolve(__dirname, "node_modules/stream-browserify"),
  http: path.resolve(__dirname, "node_modules/stream-http"),
  https: path.resolve(__dirname, "node_modules/https-browserify"),
  crypto: path.resolve(__dirname, "node_modules/crypto-browserify"),
  events: path.resolve(__dirname, "node_modules/events"),
  buffer: path.resolve(__dirname, "node_modules/buffer"),
  process: path.resolve(__dirname, "node_modules/process/browser"),
  util: path.resolve(__dirname, "node_modules/util"),
  url: path.resolve(__dirname, "node_modules/url"),
  zlib: path.resolve(__dirname, "node_modules/browserify-zlib"),
  assert: path.resolve(__dirname, "node_modules/assert"),
  net: path.resolve(__dirname, "node_modules/events"),
  tls: path.resolve(__dirname, "node_modules/events"),
  path: path.resolve(__dirname, "node_modules/path-browserify"),
  os: path.resolve(__dirname, "node_modules/os-browserify/browser"),
};

module.exports = config;
