const IOS_PATTERN = /iPad|iPhone|iPod/i;
const MACOS_PATTERN = /Macintosh/i;
const HARMONYOS_PATTERN = /HarmonyOS|OpenHarmony|ArkWeb/i;
const HUAWEI_PATTERN = /HUAWEI|HuaweiBrowser|HMSCore/i;
const XIAOMI_PATTERN = /Xiaomi|Redmi|POCO|MiuiBrowser|MIUI|HyperOS/i;
const VIVO_PATTERN = /vivo|iQOO|VivoBrowser/i;
const OPPO_PATTERN = /OPPO|OnePlus|realme|HeyTap|ColorOS/i;
const SAMSUNG_PATTERN = /Samsung|SM-|SamsungBrowser/i;
const ANDROID_PATTERN = /Android/i;
const MOBILE_PATTERN = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony|ArkWeb/i;

const STORE_ICON_FILES = {
  ios: "app-store.png",
  harmonyos: "huawei-appgallery.png",
  huawei_android: "huawei-appgallery.png",
  xiaomi: "xiaomi-appstore.png",
  vivo: "vivo-appstore.png",
  oppo: "oppo-appstore.png",
  samsung: "galaxy-store.png",
  google_play: "google-play.png",
};

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function storeIconFile(storeKey) {
  return Object.prototype.hasOwnProperty.call(STORE_ICON_FILES, storeKey)
    ? STORE_ICON_FILES[storeKey]
    : null;
}

export function parseExtraStores(raw) {
  if (Array.isArray(raw)) {
    return raw;
  }

  if (typeof raw !== "string" || raw.trim() === "") {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isIOSDevice(userAgent, platform = "", maxTouchPoints = 0) {
  return (
    IOS_PATTERN.test(userAgent) ||
    (platform === "MacIntel" && maxTouchPoints > 1)
  );
}

export function isHarmonyOSDevice(userAgent) {
  return HARMONYOS_PATTERN.test(userAgent);
}

export function isMacOSDevice(userAgent) {
  return MACOS_PATTERN.test(userAgent);
}

export function isHuaweiAndroidDevice(userAgent) {
  return ANDROID_PATTERN.test(userAgent) && HUAWEI_PATTERN.test(userAgent);
}

function isAndroidBrandDevice(userAgent, brandPattern) {
  return ANDROID_PATTERN.test(userAgent) && brandPattern.test(userAgent);
}

export function isAndroidDevice(userAgent) {
  return ANDROID_PATTERN.test(userAgent);
}

export function isMobileDevice(userAgent, platform = "", maxTouchPoints = 0) {
  return (
    MOBILE_PATTERN.test(userAgent) ||
    isIOSDevice(userAgent, platform, maxTouchPoints)
  );
}

export function isUserAgentExcluded(userAgent, patterns) {
  const haystack = userAgent.toLowerCase();

  return patterns.some((pattern) =>
    haystack.includes(pattern.toLowerCase())
  );
}

export function findExtraStore(userAgent, stores) {
  for (const store of stores) {
    const name = clean(store?.name);
    const url = clean(store?.url);
    const pattern = clean(store?.ua_pattern);

    if (!name || !url || !pattern) {
      continue;
    }

    let regex;
    try {
      regex = new RegExp(pattern, "i");
    } catch {
      continue;
    }

    if (regex.test(userAgent)) {
      return { url, label: name, storeKey: "extra" };
    }
  }

  return null;
}

function storeFor(url, storeKey) {
  const normalizedUrl = clean(url);
  return normalizedUrl ? { url: normalizedUrl, storeKey } : null;
}

export function resolveStore({
  userAgent,
  platform,
  maxTouchPoints,
  settings,
  extraStores,
}) {
  const extraStore = findExtraStore(userAgent, extraStores);
  if (extraStore) {
    return extraStore;
  }

  let matched = null;

  if (
    isIOSDevice(userAgent, platform, maxTouchPoints) ||
    (settings.app_download_banner_macos_uses_ios !== false &&
      isMacOSDevice(userAgent))
  ) {
    matched = storeFor(settings.app_download_banner_ios_url, "ios");
  } else if (isHarmonyOSDevice(userAgent)) {
    matched = storeFor(settings.app_download_banner_harmonyos_url, "harmonyos");
  } else if (isHuaweiAndroidDevice(userAgent)) {
    matched = storeFor(
      settings.app_download_banner_huawei_android_url,
      "huawei_android"
    );
  } else if (isAndroidBrandDevice(userAgent, XIAOMI_PATTERN)) {
    matched = storeFor(settings.app_download_banner_xiaomi_url, "xiaomi");
  } else if (isAndroidBrandDevice(userAgent, VIVO_PATTERN)) {
    matched = storeFor(settings.app_download_banner_vivo_url, "vivo");
  } else if (isAndroidBrandDevice(userAgent, OPPO_PATTERN)) {
    matched = storeFor(settings.app_download_banner_oppo_url, "oppo");
  } else if (isAndroidBrandDevice(userAgent, SAMSUNG_PATTERN)) {
    matched = storeFor(settings.app_download_banner_samsung_url, "samsung");
  } else if (isAndroidDevice(userAgent)) {
    matched = storeFor(
      settings.app_download_banner_google_play_url,
      "google_play"
    );
  }

  return matched || storeFor(settings.app_download_banner_fallback_url, "fallback");
}
