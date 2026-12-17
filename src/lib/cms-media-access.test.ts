import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  contentReferencesMediaPath,
  detectSafeImageContentType,
  isSafeCmsMediaPath,
  resolveUploadImageContentType,
  sanitizeMediaFilename,
} from "./cms-media-access";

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
    assert.equal(contentReferencesMediaPath({ image: `/${path}` }, path), true);
    assert.equal(contentReferencesMediaPath([`<img src=\"/api/public/media/${path}\">`], path), true);
    assert.equal(contentReferencesMediaPath("cms_blog_posts/6fcb1-photo.jpg.backup", path), false);
  });

  test("sanitizes filenames so consecutive dots or spaces cannot break media path checks", () => {
    const sanitized = sanitizeMediaFilename("..WhatsApp Image..2026 (1).jpeg");
    assert.equal(sanitized, "WhatsApp-Image.2026--1-.jpeg");
    assert.equal(isSafeCmsMediaPath(`cms_blog_posts/id-${sanitized}`), true);
  });

  test("infers upload content type from safe image type or filename extension", () => {
    assert.equal(resolveUploadImageContentType({ type: "image/png", name: "cover.png" }), "image/png");
    assert.equal(resolveUploadImageContentType({ type: "", name: "cover.webp" }), "image/webp");
    assert.equal(
      resolveUploadImageContentType({ type: "application/octet-stream", name: "photo.JPEG" }),
      "image/jpeg",
    );
    assert.equal(resolveUploadImageContentType({ type: "image/svg+xml", name: "vector.svg" }), undefined);
  });

  test("detects raster images from bytes even when storage returns octet-stream or empty type", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const svg = new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>");

    assert.equal(detectSafeImageContentType(jpeg, "application/octet-stream"), "image/jpeg");
    assert.equal(detectSafeImageContentType(png, ""), "image/png");
    assert.equal(detectSafeImageContentType(webp, null), "image/webp");
    assert.equal(detectSafeImageContentType(svg, "image/svg+xml"), null);
    assert.equal(detectSafeImageContentType(svg, "image/png"), null);
  });
});