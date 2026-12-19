import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/news/")({
  beforeLoad: () => {
    throw redirect({
      to: "/blog",
      search: { type: "news" },
      replace: true,
    });
  },
});
