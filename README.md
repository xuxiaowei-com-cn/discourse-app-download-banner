# discourse-app-download-banner

Discourse 顶部应用下载横幅插件。按访问设备的平台展示对应的应用商店地址，识别不了的回退到发布页。
**对所有访客显示，不判断登录状态与用户等级。**

## 功能

- 在论坛顶部（`above-site-header`）显示横幅，包含标题、说明、商店按钮、其他下载方式与关闭按钮。
- 商店按钮带对应应用商店的官方图标：iOS App Store、华为应用市场（鸿蒙 / 华为安卓）、Google Play、
  小米应用商店、vivo 应用商店、OPPO 软件商店、三星 Galaxy Store；兜底下载与额外商店按钮保持纯文字。
- 支持 iOS / iPadOS、HarmonyOS、华为安卓、小米安卓、VIVO 安卓、OPPO 安卓、三星安卓、其他 Android 与兜底下载地址。
- 默认让 Mac OS X 桌面设备也使用 iOS 的 App Store 地址，可用 `app_download_banner_macos_uses_ios` 关闭。
- 后台可以维护“额外商店”规则：按列表顺序匹配 UA 正则，先匹配到的优先于内置平台判断。
- 关闭后按 `app_download_banner_dismiss_days` 的天数不再显示（默认 7 天，浏览器 `localStorage`），到期自动恢复；
  关闭按钮的提示与关闭后的 toast 都会明确写出这个天数。
- 支持后台配置横幅自动关闭秒数；自动关闭同样进入“几天内不再提示”的冷却时间。
- 横幅标题、说明、其他下载方式、关闭提示和关闭后 toast 的文案都可以在后台配置（支持 `%{days}` 占位符）。
- 支持按页面路径排除显示，例如 `/admin`、`/admin/*`；路径匹配忽略域名、查询串和末尾斜杠，`*` 匹配任意字符（包括 `/`）。
- 支持按 User-Agent 关键字排除显示；默认排除 UA 含 `io.xuxiaowei` 的论坛坞 App 内 WebView，普通浏览器不受影响。
- `app_download_banner_mobile_only` 打开时只在手机 / 平板显示；默认关闭，桌面也会显示并按其平台选择地址（Mac 走 iOS，其他未识别平台走兜底）。

## 平台匹配顺序

1. `app_download_banner_extra_stores` 按列表顺序逐项匹配 `ua_pattern`（不区分大小写的 JavaScript 正则）。
2. iOS / iPadOS：UA 含 `iPhone` / `iPad` / `iPod`，或 `MacIntel` 且 `maxTouchPoints > 1` → `app_download_banner_ios_url`。
   Mac OS X 桌面设备（UA 含 `Macintosh`）在 `app_download_banner_macos_uses_ios` 开启时也走这个 iOS 地址。
3. HarmonyOS / OpenHarmony / ArkWeb：UA 含 `HarmonyOS` / `OpenHarmony` / `ArkWeb` → `app_download_banner_harmonyos_url`。
4. 华为安卓：UA 同时含 `Android` 与 `HUAWEI` / `HuaweiBrowser` / `HMSCore` → `app_download_banner_huawei_android_url`。
5. 小米安卓：UA 同时含 `Android` 与 `Xiaomi` / `Redmi` / `POCO` / `MiuiBrowser` / `MIUI` / `HyperOS` → `app_download_banner_xiaomi_url`。
6. VIVO 安卓：UA 同时含 `Android` 与 `vivo` / `iQOO` / `VivoBrowser` → `app_download_banner_vivo_url`。
7. OPPO 安卓：UA 同时含 `Android` 与 `OPPO` / `OnePlus` / `realme` / `HeyTap` / `ColorOS` → `app_download_banner_oppo_url`。
8. 三星安卓：UA 同时含 `Android` 与 `Samsung` / `SM-` / `SamsungBrowser` → `app_download_banner_samsung_url`。
9. 其他 Android → `app_download_banner_google_play_url`。
10. 以上都未匹配，或命中的地址留空 → `app_download_banner_fallback_url`。

浏览器 UA 只能近似识别：有些 HarmonyOS 设备的 UA 仍带 Android 标记，部分华为安卓机型也可能落到
Google Play 或兜底地址；小米 / VIVO / OPPO / 三星的部分浏览器 UA 只带机型代号，不一定命中品牌关键字。
因此“其他下载方式”链接始终指向兜底地址，方便用户自行选择。

## 后台设置

`管理 → 插件 → discourse-app-download-banner → 设置`。

| 设置 | 默认 | 说明 |
|--|--|--|
| `app_download_banner_enabled` | 开启 | 插件总开关；开启后所有访客都可见 |
| `app_download_banner_title` | 留空 | 横幅标题，留空使用按界面语言生成的默认文案 |
| `app_download_banner_description` | 留空 | 横幅说明，留空使用按界面语言生成的默认文案 |
| `app_download_banner_other_downloads_label` | 留空 | “其他下载方式”链接文案 |
| `app_download_banner_close_label` | 留空 | 关闭按钮的提示文案，支持 `%{days}` 占位符 |
| `app_download_banner_dismissed_message` | 留空 | 关闭后的 toast 文案，支持 `%{days}` 占位符 |
| `app_download_banner_ios_url` | App Store 链接 | iOS / iPadOS 的下载地址 |
| `app_download_banner_harmonyos_url` | 鸿蒙应用市场链接 | HarmonyOS / OpenHarmony / ArkWeb 的下载地址 |
| `app_download_banner_huawei_android_url` | 华为安卓应用市场链接 | 华为安卓设备的下载地址 |
| `app_download_banner_xiaomi_url` | 留空 | 小米安卓设备的下载地址；留空时回退到兜底地址 |
| `app_download_banner_vivo_url` | 留空 | VIVO 安卓设备的下载地址；留空时回退到兜底地址 |
| `app_download_banner_oppo_url` | 留空 | OPPO 安卓设备的下载地址；留空时回退到兜底地址 |
| `app_download_banner_samsung_url` | 留空 | 三星安卓设备的下载地址；留空时回退到兜底地址 |
| `app_download_banner_google_play_url` | Google Play 链接 | 其他 Android 设备的下载地址 |
| `app_download_banner_fallback_url` | GitCode Releases | 兜底下载地址，同时是「其他下载方式」入口 |
| `app_download_banner_mobile_only` | 关闭 | 开启后只在手机 / 平板显示 |
| `app_download_banner_macos_uses_ios` | 开启 | Mac OS X 桌面设备使用 iOS 的 App Store 地址；关闭后回退到兜底地址 |
| `app_download_banner_excluded_paths` | `/admin\|/admin/*\|/user-api-key\|/user-api-key/*` | 不显示横幅的页面路径；`*` 可匹配多级路径，留空为不排除 |
| `app_download_banner_excluded_user_agents` | `io.xuxiaowei` | UA 包含任一关键字即隐藏（不区分大小写），默认排除所有论坛坞 App 内 WebView |
| `app_download_banner_auto_close_seconds` | `0` | 横幅显示多少秒后自动关闭；`0` 为不自动关闭 |
| `app_download_banner_dismiss_days` | `7` | 关闭后多少天内不再显示，范围 1–365 |
| `app_download_banner_extra_stores` | 空 | 额外商店规则，见下一节 |

默认已上架的商店地址：

- iOS：<https://apps.apple.com/cn/app/id6824755407>
- 华为鸿蒙：<https://appgallery.huawei.com/app/detail?id=io.xuxiaowei.www>
- 华为安卓：<https://appgallery.huawei.com/app/C119327635>
- Google Play：<https://play.google.com/store/apps/details?id=io.xuxiaowei.android>
- 兜底：<https://gitcode.com/xuxiaowei-io/discourse-app-release/releases>

小米、VIVO、OPPO、三星的商店地址尚未上架，四个 `*_url` 设置默认留空；对应的品牌 UA 命中后会走兜底地址。
上架后分别把 `app_download_banner_xiaomi_url`、`app_download_banner_vivo_url`、
`app_download_banner_oppo_url`、`app_download_banner_samsung_url` 填成商店详情页地址即可，不需要改代码。

## 后续增加其他手机应用商店

在 `app_download_banner_extra_stores` 中新增一项，填写三个字段：

| 字段 | 说明 |
|--|--|
| `name` | 按钮显示的名称，如 `小米应用商店` |
| `url` | 该商店的下载地址 |
| `ua_pattern` | 不区分大小写的 UA 正则，如 `Xiaomi\|MIUI\|HyperOS` |

示例条目：

```json
{
  "name": "小米应用商店",
  "url": "https://example.com/app",
  "ua_pattern": "Xiaomi|MIUI|HyperOS"
}
```

列表顺序就是优先级，排在前面的先匹配；匹配到就不再走内置平台判断。正则写错时该项会被跳过，不会让横幅崩溃。

## 排除显示的页面路径

`app_download_banner_excluded_paths` 是一个简单列表，每项填一个路径模式：

- `/admin`：只匹配后台首页本身（`/admin`、`/admin/` 都算，查询串忽略）。
- `/admin/*`：匹配后台的所有子页面，如 `/admin/site_settings`、`/admin/users/1`。
- `/t/*/print`、`/u/*`、`*` 等也可用；`*` 匹配任意字符，包括 `/`。
- 留空表示不排除任何页面。

匹配的是当前页面的 URL path，不含域名与查询串。默认值是
`/admin|/admin/*|/user-api-key|/user-api-key/*`（后台列表用 `|` 分隔）。
如果论坛部署在子路径下，路径模式要包含该前缀。

其中 `/user-api-key` 与 `/user-api-key/*` 是论坛坞 App「添加账号」授权页 `/user-api-key/new` 的路径：
这一页在 App 内 WebView 里打开，默认排除后不会显示下载横幅。App 内其他 WebView（绑定手机号、政策兜底页）
由下面的 UA 规则排除。

## App 内 WebView（UA 排除）

App 端的 WebView 会在默认 UA 末尾追加 `defaultUserAgent()`（如 `io.xuxiaowei.www/v0.0.28`，Android 是
`io.xuxiaowei.android/…`）；`DiscourseLogin`、`PhoneBinding`、`PolicyWeb` 三个页面都通过
`onControllerAttached` 调用同一个 helper 追加。插件设置 `app_download_banner_excluded_user_agents`
默认是 `io.xuxiaowei`，按不区分大小写的子串匹配 UA，命中就隐藏横幅；普通手机浏览器不会被排除。

改为空可关闭这条规则；想排除其他内嵌浏览器时，把对应 UA 关键字加入列表即可。

## 和 Discourse 内置设置的关系

- **要关闭 `Native app install banner iOS` 与 `Native app install banner Android`**。前者使用的是隐藏的
  `ios_app_id`（默认 `1173672076`，即 Discourse Hub），且只对登录且信任等级 ≥1 的用户显示；
  后者只把 manifest 的 `related_applications` 指向 Google Play 的 `com.discourse`。
- **`App association Android` / `App association iOS` 不是安装横幅，也不要因为这个插件关闭**。
  它们只是原样发布 `assetlinks.json` / `apple-app-site-association`，用于 App Links / Universal Links。
  这两个设置和本插件互不替代：关联文件负责“安装后由 App 接管链接”，本插件负责“引导下载”。

## 图标来源

商店按钮图标均使用官方品牌资源，未使用第三方图标库重绘；资源位于
`public/images/store-icons/`，通过 `/plugins/discourse-app-download-banner/images/store-icons/` 提供。
除按下方说明裁掉透明留白、缩放尺寸并栅格化外，没有改动图形。

| 商店按钮 | 文件 | 来源 |
| --- | --- | --- |
| iOS App Store | [app-store.png](public/images/store-icons/app-store.png) | Apple 官方 App Store 图标，取自 macOS 自带的 `/System/Applications/App Store.app/Contents/Resources/AppIcon.icns`，用 `sips` 导出 256×256 PNG（与参考项目 `app-dl-stats` 的 `60039dfb` 提交同源）。品牌规范见 [App Store Marketing Resources and Identity Guidelines](https://developer.apple.com/app-store/marketing/guidelines/) |
| 华为应用市场（鸿蒙、华为安卓共用） | [huawei-appgallery.png](public/images/store-icons/huawei-appgallery.png) | 华为开发者设计资源中的「华为应用市场图标」PNG @3x 版本（300×300）：<https://developer.huawei.com/consumer/cn/design/resource/>（与参考项目同源） |
| Google Play | [google-play.png](public/images/store-icons/google-play.png) | Google 官方 Google Play 彩色三角标识（Product Logos `play_prism` 2x 版本，128×128 PNG）：<https://fonts.gstatic.com/s/i/productlogos/play_prism/v8/web-64dp/logo_play_prism_color_2x_web_64dp.png>（与参考项目同源）。品牌规范见 [Google Play Brand guidelines](https://developer.android.google.cn/distribute/marketing-tools/brand-guidelines) |
| 小米应用商店 | [xiaomi-appstore.png](public/images/store-icons/xiaomi-appstore.png) | 小米官网 GetApps 应用图标 SVG（标题 `Imagery/App Icons/GetApps`，对应包名 `com.xiaomi.market`）：<https://global.app.mi.com/_getapps/img/logo.9ea79ca.svg>，栅格化为 256×256 PNG |
| vivo 应用商店 | [vivo-appstore.png](public/images/store-icons/vivo-appstore.png) | vivo 官方应用商店「应用商店」详情页（appId=51699）：<https://h5coml.vivo.com.cn/h5coml/appdetail_h5/browser_v2/index.html?appId=51699>，图标取自页面使用的 vivo 官方 CDN 资源 <https://imgwsdl.vivo.com.cn/appstore/developer/icon/20230420/202304201118001bcvy.webp>，转为 256×256 PNG |
| OPPO 软件商店 | [oppo-appstore.png](public/images/store-icons/oppo-appstore.png) | OPPO 官方应用介绍页 <https://adsfs.heytapimage.com/marketing/template/introduction/index.html?pkg=com.heytap.market> 的官方接口返回的应用图标 <https://store01.heytapimage.com/img/202502/17/4624c13f7d522c6b73c0d8fd24c88d17.png>，缩放为 256×256 PNG |
| 三星 Galaxy Store | [galaxy-store.png](public/images/store-icons/galaxy-store.png) | 三星开发者 Galaxy Store 页面官方资源 <https://d3unf4s5rp9dfh.cloudfront.net/GLXYSTORE/potential-galaxy_store.png>，裁掉透明留白并缩放为 256×256 PNG |

其他说明：

- 按钮内图标显示为 20×20px；Google Play 图标另加白色圆角衬底，避免彩色三角在蓝色主按钮上不清晰
  （与参考项目对 Google Play 的处理一致）。
- 兜底下载（GitCode Releases）与后台 `app_download_banner_extra_stores` 自定义的额外商店没有官方商店图标，
  按钮保持纯文字；参考项目同样对 GitHub Releases、GitCode 渠道保留字母占位。
- 上述品牌图标归各自权利人所有，使用时请遵循对应品牌的规范，不要修改图形或暗示官方背书。

## 本地测试

在 docker compose 的 `web.volumes` 中加入插件目录并重建容器：

```yaml
      - ../../../cnb.cool/xuxiaowei.com.cn/discourse-app-download-banner:/var/www/discourse/plugins/discourse-app-download-banner
```

容器启动时的 `assets:precompile:build_plugins` 会编译插件的 JS / SCSS。重启后可执行：

```bash
docker exec discourse-web bash -lc \
  'cd /var/www/discourse && RAILS_ENV=production bundle exec rails runner "
    puts SiteSetting.app_download_banner_enabled
    puts SiteSetting.app_download_banner_ios_url
  "'
```

移动端可在 Chrome DevTools 的设备模拟里切换 iPhone / Android UA，或直接修改请求的 User-Agent 验证；
设置 `app_download_banner_extra_stores` 后可核对对应 UA 是否优先命中额外商店。
