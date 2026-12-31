import { MantineProvider } from "@mantine/core";
import { NodeViewProps } from "@tiptap/react";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import MentionView from "./mention-view";

const queries = vi.hoisted(() => ({ icon: null as string | null }));

vi.mock("@tiptap/react", () => ({
  NodeViewWrapper: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
}));
vi.mock("@/features/page/queries/page-query.ts", () => ({
  usePageQuery: () => ({ data: undefined, isError: false }),
}));
vi.mock("@/features/share/queries/share-query.ts", () => ({
  useSharePageQuery: () => ({
    data: { page: { title: "Roadmap", icon: queries.icon } },
  }),
}));
vi.mock("@/features/public-space/queries/public-space-query.ts", () => ({
  usePublicSpacePageQuery: () => ({
    data: {
      page: { title: "Roadmap", icon: queries.icon },
      space: { slug: "handbook" },
    },
  }),
}));
vi.mock("./user-mention", () => ({ UserMention: () => null }));

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

afterEach(cleanup);

function renderMention(path: string, route: string) {
  const node = {
    attrs: {
      entityType: "page",
      entityId: "page-id",
      slugId: "abc123",
      label: "Roadmap",
    },
  };
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path={route}
            element={<MentionView {...({ node } as unknown as NodeViewProps)} />}
          />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

describe.each([
  ["a shared page", "/share/s1/p/home-xyz", "/share/:shareId/p/:pageSlug"],
  ["a public space", "/docs/handbook/home-xyz", "/docs/:spaceSlug/:pageSlug"],
])("page mention on %s", (_, path, route) => {
  it("shows the page emoji", () => {
    queries.icon = "🚀";
    const { container } = renderMention(path, route);

    expect(screen.getByRole("link").textContent).toBe("🚀Roadmap");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("shows the document icon when the page has no emoji", () => {
    queries.icon = null;
    const { container } = renderMention(path, route);

    expect(screen.getByRole("link").textContent).toBe("Roadmap");
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
