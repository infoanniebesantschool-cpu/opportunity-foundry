import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  ARCHIVED_BLOGSPOT_POST_IDS,
  extractNewBlogspotPosts,
  type BlogspotFeedResponse,
  type ExistingBlogPostRef,
} from "./blogspot-sync";

describe("Blogspot new-post sync", () => {
  test("skips all 61 archived historical Blogspot posts", () => {
    const archivedEntries = Array.from(ARCHIVED_BLOGSPOT_POST_IDS).map((id, idx) => ({
      id: { $t: id },
      published: { $t: "2025-06-18T19:00:00.000+05:30" },
      updated: { $t: "2026-01-12T21:04:19.153+05:30" },
      title: { $t: `Archived post ${idx}` },
      content: { $t: `<p>Archived content ${idx}</p>` },
      link: [
        {
          rel: "alternate",
          href: `https://anniebesantschool.blogspot.com/2025/06/archived-${idx}.html`,
        },
      ],
    }));

    const result = extractNewBlogspotPosts({ feed: { entry: archivedEntries } }, [], new Set());
    assert.equal(ARCHIVED_BLOGSPOT_POST_IDS.size, 61);
    assert.equal(result.length, 0);
  });

  test("skips posts already tracked in syncedPostIds or existing in CMS", () => {
    const existingPosts: ExistingBlogPostRef[] = [
      {
        slug: "quizabled-12",
        title: "Quizabled 12th Edition",
        published_at: "2026-12-17",
        body: ["[View original](https://anniebesantschool.blogspot.com/2026/12/quizabled-12.html)"],
      },
      {
        slug: "annual-sports-day-2026",
        title: "Annual Sports Day 2026",
        published_at: "2026-12-10",
      },
    ];

    const feed: BlogspotFeedResponse = {
      feed: {
        entry: [
          {
            id: { $t: "tag:blogger.com,1999:blog-7777461905177176129.post-999000111222333" },
            published: { $t: "2026-12-05T10:00:00.000+05:30" },
            title: { $t: "Previously synced then deleted post" },
            content: { $t: "<p>Should not be re-imported.</p>" },
          },
          {
            id: { $t: "tag:blogger.com,1999:blog-7777461905177176129.post-888000111222333" },
            published: { $t: "2026-12-17T10:00:00.000+05:30" },
            title: { $t: "Different title but same alternate URL" },
            content: { $t: "<p>Already linked in body.</p>" },
            link: [
              {
                rel: "alternate",
                href: "https://anniebesantschool.blogspot.com/2026/12/quizabled-12.html",
              },
            ],
          },
          {
            id: { $t: "tag:blogger.com,1999:blog-7777461905177176129.post-777000111222333" },
            published: { $t: "2026-12-10T09:00:00.000+05:30" },
            title: { $t: "Annual Sports Day 2026" },
            content: { $t: "<p>Duplicate by title and date.</p>" },
          },
        ],
      },
    };

    const result = extractNewBlogspotPosts(
      feed,
      existingPosts,
      new Set(["tag:blogger.com,1999:blog-7777461905177176129.post-999000111222333"]),
    );
    assert.equal(result.length, 0);
  });

  test("extracts genuinely new Blogspot entries with upgraded images, markdown blocks, and unique slugs", () => {
    const existingPosts: ExistingBlogPostRef[] = [
      {
        slug: "school-update",
        title: "School Update",
        published_at: "2024-01-01",
      },
    ];

    const feed: BlogspotFeedResponse = {
      feed: {
        entry: [
          {
            id: { $t: "tag:blogger.com,1999:blog-7777461905177176129.post-111222333444555" },
            published: { $t: "2026-12-18T10:15:00.000+05:30" },
            updated: { $t: "2026-12-18T10:20:00.000+05:30" },
            title: { $t: "School Update" },
            category: [{ term: "2026" }, { term: "Events" }],
            content: {
              $t: [
                '<div class="separator"><a href="https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s1600/photo.jpg"><img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s320/photo.jpg" /></a></div>',
                "<p>Students showcased their <strong>handloom</strong> work &amp; crafts.</p>",
                "<ul><li>Handloom mats</li><li>Herbal colours</li></ul>",
              ].join(""),
            },
            link: [
              {
                rel: "alternate",
                href: "https://anniebesantschool.blogspot.com/2026/12/school-update.html",
              },
            ],
          },
          {
            id: { $t: "tag:blogger.com,1999:blog-7777461905177176129.post-666777888999000" },
            published: { $t: "2026-12-18T11:00:00.000+05:30" },
            title: { $t: "बौद्धिक दिव्यांग बच्चों का सांस्कृतिक कार्यक्रम" },
            content: {
              $t: '<iframe src="https://www.youtube.com/embed/AbCdEf12345" width="320" height="266"></iframe>',
            },
            link: [
              {
                rel: "alternate",
                href: "https://anniebesantschool.blogspot.com/2026/12/blog-post.html",
              },
            ],
          },
        ],
      },
    };

    const result = extractNewBlogspotPosts(feed, existingPosts, new Set());
    assert.equal(result.length, 2);

    const first = result[0]!;
    assert.equal(first.row.slug, "school-update-444555");
    assert.equal(first.row.published_at, "2026-12-18");
    assert.equal(first.row.category, "Events");
    assert.equal(first.row.image_url, "https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s1600/photo.jpg");
    assert.deepEqual(first.row.body, [
      "Students showcased their **handloom** work & crafts.",
      "- Handloom mats\n- Herbal colours",
    ]);
    assert.equal(first.row.published, true);

    const second = result[1]!;
    assert.equal(second.row.slug, "journal-2026-12-18-999000");
    assert.equal(second.row.image_url, "https://img.youtube.com/vi/AbCdEf12345/hqdefault.jpg");
    assert.deepEqual(second.row.body, [
      "Watch video: [YouTube Video](https://www.youtube.com/watch?v=AbCdEf12345)",
    ]);
  });

  test("preserves all additional images in multi-image Blogspot posts without duplicating the cover image", () => {
    const feed: BlogspotFeedResponse = {
      feed: {
        entry: [
          {
            id: { $t: "tag:blogger.com,1999:blog-7777461905177176129.post-123456789012345" },
            published: { $t: "2026-12-18T12:00:00.000+05:30" },
            title: { $t: "Exhibition Photo Gallery" },
            content: {
              $t: [
                '<p class="mobile-photo"><a href="https://blogger.googleusercontent.com/img/a/COVER_IMG"><img src="https://blogger.googleusercontent.com/img/a/COVER_IMG=s320" alt="Cover photo" /></a></p>',
                "<p>Opening ceremony with learners and parents.</p>",
                '<p class="mobile-photo"><a href="https://blogger.googleusercontent.com/img/a/SECOND_IMG"><img src="https://blogger.googleusercontent.com/img/a/SECOND_IMG=s320" alt="Handloom stall" /></a></p>',
                '<div class="separator"><img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s400/third.jpg" alt="Candle table" /></div>',
              ].join(""),
            },
            link: [
              {
                rel: "alternate",
                href: "https://anniebesantschool.blogspot.com/2026/12/exhibition-gallery.html",
              },
            ],
          },
        ],
      },
    };

    const result = extractNewBlogspotPosts(feed, [], new Set());
    assert.equal(result.length, 1);

    const post = result[0]!;
    assert.equal(post.row.image_url, "https://blogger.googleusercontent.com/img/a/COVER_IMG");
    assert.equal(post.row.excerpt, "Opening ceremony with learners and parents.");
    assert.deepEqual(post.row.body, [
      "Opening ceremony with learners and parents.",
      "![Handloom stall](https://blogger.googleusercontent.com/img/a/SECOND_IMG)",
      "![Candle table](https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s1600/third.jpg)",
    ]);
  });
});
