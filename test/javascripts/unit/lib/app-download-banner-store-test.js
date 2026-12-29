import { module, test } from "qunit";
import {
  isUserAgentExcluded,
  parseExtraStores,
  resolveStore,
  storeIconFile,
} from "discourse/plugins/discourse-app-download-banner/discourse/lib/app-download-banner-store";

const SETTINGS = {
  app_download_banner_ios_url: "https://apps.apple.com/cn/app/id6824755407",
  app_download_banner_harmonyos_url:
    "https://appgallery.huawei.com/app/detail?id=io.xuxiaowei.www",
  app_download_banner_huawei_android_url:
    "https://appgallery.huawei.com/app/C119327635",
  app_download_banner_xiaomi_url: "https://example.com/xiaomi",
  app_download_banner_vivo_url: "https://example.com/vivo",
  app_download_banner_oppo_url: "https://example.com/oppo",
  app_download_banner_samsung_url: "https://example.com/samsung",
  app_download_banner_google_play_url:
    "https://play.google.com/store/apps/details?id=io.xuxiaowei.android",
  app_download_banner_fallback_url:
    "https://gitcode.com/xuxiaowei-io/discourse-app-release/releases",
  app_download_banner_macos_uses_ios: true,
};

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const IPAD_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const HARMONYOS_UA =
  "Mozilla/5.0 (Phone; OpenHarmony 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36 ArkWeb/4.1.6.1 Mobile HuaweiBrowser/5.0";
const HUAWEI_ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 12; HUAWEI P50) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36";
const XIAOMI_UA =
  "Mozilla/5.0 (Linux; Android 14; 23127PN0CC Build/UKQ1.230804.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 XiaoMi/MiuiBrowser/18.0.1";
const VIVO_UA =
  "Mozilla/5.0 (Linux; Android 14; V2241A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 VivoBrowser/17.5.0.0";
const OPPO_UA =
  "Mozilla/5.0 (Linux; Android 14; PHB110) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 HeyTapBrowser/40.8.3.1";
const SAMSUNG_UA =
  "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36";
const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const MACOS_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const WINDOWS_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function pick(userAgent, overrides = {}) {
  return resolveStore({
    userAgent,
    platform: overrides.platform || "",
    maxTouchPoints: overrides.maxTouchPoints || 0,
    settings: { ...SETTINGS, ...overrides.settings },
    extraStores: overrides.extraStores || [],
  });
}

module("Unit | Lib | app-download-banner-store", function () {
  test("matches the built-in platform stores", function (assert) {
    assert.strictEqual(pick(IPHONE_UA).storeKey, "ios");
    assert.strictEqual(
      pick(IPAD_UA, { platform: "MacIntel", maxTouchPoints: 5 }).storeKey,
      "ios"
    );
    assert.strictEqual(pick(HARMONYOS_UA).storeKey, "harmonyos");
    assert.strictEqual(pick(HUAWEI_ANDROID_UA).storeKey, "huawei_android");
    assert.strictEqual(pick(XIAOMI_UA).storeKey, "xiaomi");
    assert.strictEqual(pick(VIVO_UA).storeKey, "vivo");
    assert.strictEqual(pick(OPPO_UA).storeKey, "oppo");
    assert.strictEqual(pick(SAMSUNG_UA).storeKey, "samsung");
    assert.strictEqual(pick(ANDROID_UA).storeKey, "google_play");
    assert.strictEqual(pick(MACOS_UA).storeKey, "ios");
    assert.strictEqual(
      pick(MACOS_UA, {
        settings: { app_download_banner_macos_uses_ios: false },
      }).storeKey,
      "fallback"
    );
    assert.strictEqual(pick(WINDOWS_UA).storeKey, "fallback");
  });

  test("extra stores match before built-in platform checks", function (assert) {
    const store = pick(ANDROID_UA, {
      extraStores: [
        {
          name: "小米应用商店",
          url: "https://example.com/xiaomi",
          ua_pattern: "Pixel",
        },
      ],
    });

    assert.strictEqual(store.storeKey, "extra");
    assert.strictEqual(store.label, "小米应用商店");
    assert.strictEqual(store.url, "https://example.com/xiaomi");
  });

  test("an invalid extra-store regex is skipped", function (assert) {
    const store = pick(ANDROID_UA, {
      extraStores: [
        { name: "坏正则", url: "https://example.com/bad", ua_pattern: "[" },
        {
          name: "Pixel Store",
          url: "https://example.com/pixel",
          ua_pattern: "Pixel",
        },
      ],
    });

    assert.strictEqual(store.storeKey, "extra");
    assert.strictEqual(store.label, "Pixel Store");
  });

  test("falls back when the matched platform URL is empty", function (assert) {
    const store = pick(IPHONE_UA, {
      settings: { app_download_banner_ios_url: " " },
    });

    assert.strictEqual(store.storeKey, "fallback");
  });

  test("falls back when a brand store URL is empty", function (assert) {
    const store = pick(XIAOMI_UA, {
      settings: { app_download_banner_xiaomi_url: "" },
    });

    assert.strictEqual(store.storeKey, "fallback");
  });

  test("parses object-list setting values safely", function (assert) {
    assert.deepEqual(parseExtraStores([]), []);
    assert.deepEqual(parseExtraStores(""), []);
    assert.deepEqual(parseExtraStores("not json"), []);
    assert.strictEqual(parseExtraStores('[{"name":"Store"}]').length, 1);
  });

  test("provides official icons for built-in stores only", function (assert) {
    assert.strictEqual(storeIconFile("ios"), "app-store.png");
    assert.strictEqual(storeIconFile("harmonyos"), "huawei-appgallery.png");
    assert.strictEqual(storeIconFile("huawei_android"), "huawei-appgallery.png");
    assert.strictEqual(storeIconFile("xiaomi"), "xiaomi-appstore.png");
    assert.strictEqual(storeIconFile("vivo"), "vivo-appstore.png");
    assert.strictEqual(storeIconFile("oppo"), "oppo-appstore.png");
    assert.strictEqual(storeIconFile("samsung"), "galaxy-store.png");
    assert.strictEqual(storeIconFile("google_play"), "google-play.png");
    assert.strictEqual(storeIconFile("fallback"), null);
    assert.strictEqual(storeIconFile("extra"), null);
    assert.strictEqual(storeIconFile("constructor"), null);
  });

  test("excludes matching in-app user-agent substrings", function (assert) {
    assert.true(
      isUserAgentExcluded(
        "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 io.xuxiaowei.www/v0.0.28",
        ["io.xuxiaowei"]
      )
    );
    assert.true(
      isUserAgentExcluded(
        "Mozilla/5.0 (Linux; Android 14) io.XUXIAOWEI.android/v0.0.28",
        ["io.xuxiaowei"]
      )
    );
    assert.false(
      isUserAgentExcluded(
        "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
        ["io.xuxiaowei"]
      )
    );
    assert.false(isUserAgentExcluded("Mozilla/5.0", []));
  });
});
