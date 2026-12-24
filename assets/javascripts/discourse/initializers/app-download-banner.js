import { withPluginApi } from "discourse/lib/plugin-api";
import AppDownloadBanner from "../components/app-download-banner.gjs";

export default {
  name: "app-download-banner",

  initialize(container) {
    const siteSettings = container.lookup("service:site-settings");

    if (!siteSettings.app_download_banner_enabled) {
      return;
    }

    withPluginApi((api) => {
      api.renderInOutlet("above-site-header", AppDownloadBanner);
    });
  },
};
