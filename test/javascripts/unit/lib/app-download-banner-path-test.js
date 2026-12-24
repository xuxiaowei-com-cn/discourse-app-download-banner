import { module, test } from "qunit";
import {
  isPathExcluded,
  normalizePath,
  parseExcludedPaths,
} from "discourse/plugins/discourse-app-download-banner/discourse/lib/app-download-banner-path";

module("Unit | Lib | app-download-banner-path", function () {
  test("parses list setting values", function (assert) {
    assert.deepEqual(parseExcludedPaths("/admin|/admin/*"), [
      "/admin",
      "/admin/*",
    ]);
    assert.deepEqual(parseExcludedPaths(["/admin", " /t/* "]), [
      "/admin",
      "/t/*",
    ]);
    assert.deepEqual(parseExcludedPaths("/admin\n/admin/*"), [
      "/admin",
      "/admin/*",
    ]);
    assert.deepEqual(parseExcludedPaths(""), []);
  });

  test("normalizes paths and strips query strings and trailing slashes", function (assert) {
    assert.strictEqual(normalizePath("/admin/"), "/admin");
    assert.strictEqual(normalizePath("/admin?tab=1"), "/admin");
    assert.strictEqual(normalizePath("/admin#section"), "/admin");
    assert.strictEqual(normalizePath("admin"), "/admin");
    assert.strictEqual(normalizePath("/"), "/");
  });

  test("matches exact paths and wildcard patterns", function (assert) {
    assert.true(isPathExcluded("/admin", ["/admin"]));
    assert.true(isPathExcluded("/admin/", ["/admin"]));
    assert.false(isPathExcluded("/admin/site_settings", ["/admin"]));
    assert.true(isPathExcluded("/admin/site_settings", ["/admin", "/admin/*"]));
    assert.false(isPathExcluded("/admin", ["/admin/*"]));
    assert.true(isPathExcluded("/t/123/print", ["/t/*/print"]));
    assert.false(isPathExcluded("/t/123", ["/t/*/print"]));
    assert.true(isPathExcluded("/anything", ["*"]));
    assert.false(isPathExcluded("/latest", ["/admin", "/admin/*"]));
    assert.false(isPathExcluded("/admin", []));
  });

  test("ignores query strings when matching", function (assert) {
    assert.true(isPathExcluded("/admin/users?page=2", ["/admin/*"]));
    assert.true(isPathExcluded("/admin?page=2", ["/admin"]));
  });
});
