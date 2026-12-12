import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { contentReferencesMediaPath, isSafeCmsMediaPath } from "./cms-media-access";

describe("public CMS media access", () => {
  test("accepts normal nested CMS uploads and rejects path traversal", () => {
    assert.equal(isSafeCmsMediaPath("cms_blog_posts/6fcb1-photo.jpg"), true);
    assert.equal(isSafeCmsMediaPath("../private/receipt.jpg"), false);
    assert.equal(isSafeCmsMediaPath("cms-media\\private.jpg"), false);
    assert.equal(isSafeCmsMediaPath("/cms_blog_posts/photo.jpg"), false);
  });

  test("only matches exact stored paths or their public media URLs", () => {
    const path = "cms_blog_posts/6fcb1-photo.jpg";
    assert.equal(contentReferencesMediaPath({ image: path }, path), true);
    assert.equal(contentReferencesMediaPath([`<img src=\"/api/public/media/${path}\">`], path), true);
    assert.equal(contentReferencesMediaPath("cms_blog_posts/6fcb1-photo.jpg.backup", path), false);
  });
});