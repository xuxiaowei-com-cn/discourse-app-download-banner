import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { action } from "@ember/object";
import { service } from "@ember/service";
import { i18n } from "discourse-i18n";
import {
  isMobileDevice,
  parseExtraStores,
  resolveStore,
} from "../lib/app-download-banner-store.js";

const DISMISSED_AT_KEY = "app-download-banner-dismissed-at";
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DISMISS_DAYS = 7;

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export default class AppDownloadBanner extends Component {
  @service siteSettings;
  @service toasts;

  @tracked dismissed = this.readDismissed();

  constructor() {
    super(...arguments);
    this.scheduleAutoClose();
  }

  willDestroy() {
    super.willDestroy();
    this.clearAutoCloseTimer();
  }

  get shouldShow() {
    if (!this.siteSettings.app_download_banner_enabled || this.dismissed) {
      return false;
    }

    if (
      this.siteSettings.app_download_banner_mobile_only &&
      !isMobileDevice(this.userAgent, this.platform, this.maxTouchPoints)
    ) {
      return false;
    }

    return Boolean(this.store);
  }

  get store() {
    return resolveStore({
      userAgent: this.userAgent,
      platform: this.platform,
      maxTouchPoints: this.maxTouchPoints,
      settings: this.siteSettings,
      extraStores: parseExtraStores(
        this.siteSettings.app_download_banner_extra_stores
      ),
    });
  }

  get userAgent() {
    return window.navigator?.userAgent || "";
  }

  get platform() {
    return window.navigator?.platform || "";
  }

  get maxTouchPoints() {
    return window.navigator?.maxTouchPoints || 0;
  }

  get title() {
    return (
      clean(this.siteSettings.app_download_banner_title) ||
      i18n("app_download_banner.default_title")
    );
  }

  get description() {
    return (
      clean(this.siteSettings.app_download_banner_description) ||
      i18n("app_download_banner.default_description")
    );
  }

  get storeLabel() {
    if (!this.store) {
      return "";
    }

    if (this.store.storeKey === "extra") {
      return this.store.label;
    }

    return i18n(`app_download_banner.stores.${this.store.storeKey}`);
  }

  get otherDownloadsUrl() {
    const fallback = clean(this.siteSettings.app_download_banner_fallback_url);

    if (!this.store || !fallback || fallback === this.store.url) {
      return null;
    }

    return fallback;
  }

  get ariaLabel() {
    return i18n("app_download_banner.aria_label");
  }

  get otherDownloadsLabel() {
    return (
      clean(this.siteSettings.app_download_banner_other_downloads_label) ||
      i18n("app_download_banner.other_downloads")
    );
  }

  get closeLabel() {
    const custom = clean(this.siteSettings.app_download_banner_close_label);
    if (custom) {
      return this.interpolateDays(custom);
    }
    return i18n("app_download_banner.close", { days: this.dismissDays });
  }

  get dismissDays() {
    const days = Number(this.siteSettings.app_download_banner_dismiss_days);
    return Number.isFinite(days) && days > 0
      ? Math.floor(days)
      : DEFAULT_DISMISS_DAYS;
  }

  get autoCloseSeconds() {
    const seconds = Number(
      this.siteSettings.app_download_banner_auto_close_seconds
    );
    return Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  }

  get dismissDurationMs() {
    return this.dismissDays * DAY_MS;
  }

  get dismissedMessage() {
    const custom = clean(
      this.siteSettings.app_download_banner_dismissed_message
    );
    if (custom) {
      return this.interpolateDays(custom);
    }
    return i18n("app_download_banner.dismissed", { days: this.dismissDays });
  }

  interpolateDays(text) {
    return text.replace(/%\{days\}/g, String(this.dismissDays));
  }

  readDismissed() {
    try {
      const dismissedAt = Number(
        window.localStorage.getItem(DISMISSED_AT_KEY)
      );

      return (
        Number.isFinite(dismissedAt) &&
        dismissedAt > 0 &&
        Date.now() - dismissedAt < this.dismissDurationMs
      );
    } catch {
      return false;
    }
  }

  @action
  dismiss() {
    this.clearAutoCloseTimer();
    this.dismissed = true;

    try {
      window.localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()));
    } catch {
      // The banner is still dismissed for this page when storage is unavailable.
    }

    this.toasts.success({
      duration: "short",
      data: { message: this.dismissedMessage },
    });
  }

  scheduleAutoClose() {
    if (this.autoCloseSeconds <= 0 || !this.shouldShow) {
      return;
    }

    this.autoCloseTimer = window.setTimeout(() => {
      this.autoCloseTimer = null;
      if (this.shouldShow) {
        this.dismiss();
      }
    }, this.autoCloseSeconds * 1000);
  }

  clearAutoCloseTimer() {
    if (this.autoCloseTimer) {
      window.clearTimeout(this.autoCloseTimer);
      this.autoCloseTimer = null;
    }
  }

  <template>
    {{#if this.shouldShow}}
      <aside
        aria-label={{this.ariaLabel}}
        class="app-download-banner"
        data-store={{this.store.storeKey}}
      >
        <div class="app-download-banner__text">
          <span class="app-download-banner__title">{{this.title}}</span>
          <span class="app-download-banner__description">{{this.description}}</span>
        </div>
        <div class="app-download-banner__actions">
          <a
            class="btn btn-primary btn-small app-download-banner__cta"
            href={{this.store.url}}
            rel="noopener noreferrer"
            target="_blank"
          >{{this.storeLabel}}</a>
          {{#if this.otherDownloadsUrl}}
            <a
              class="app-download-banner__more"
              href={{this.otherDownloadsUrl}}
              rel="noopener noreferrer"
              target="_blank"
            >{{this.otherDownloadsLabel}}</a>
          {{/if}}
          <button
            aria-label={{this.closeLabel}}
            class="app-download-banner__close"
            title={{this.closeLabel}}
            type="button"
            {{on "click" this.dismiss}}
          >×</button>
        </div>
      </aside>
    {{/if}}
  </template>
}
