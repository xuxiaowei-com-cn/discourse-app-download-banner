# frozen_string_literal: true

# name: discourse-app-download-banner
# about: 在论坛顶部显示应用下载横幅，按手机平台配置对应的应用商店地址，并支持兜底下载页与后续扩展其他商店。
# version: 0.1.0
# authors: 徐晓伟<xuxiaowei@xuxiaowei.com.cn>
# url: https://cnb.cool/xuxiaowei.com.cn/discourse-app-download-banner
# required_version: 3.2.0

enabled_site_setting :app_download_banner_enabled

register_asset "stylesheets/common/app-download-banner.scss"
