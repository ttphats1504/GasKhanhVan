import Category from "@/models/Category";

export type NavNode = {
  key: string;
  label: string;
  href: string;
  children?: NavNode[];
};

/** Sidebar tree — keys = category slugs (matches old Ant Menu keys). */
export type CategoryNode = {
  slug: string;
  name: string;
  href: string;
  children?: CategoryNode[];
};

export function pathForCategory(slug: string) {
  if (slug === "blog" || slug === "tin-tuc") return "/tin-tuc";
  return "/" + slug;
}

/** Header mega-nav (can nest parent/child in path for breadcrumbs). */
export function buildNavFromCategories(categories: Category[]): NavNode[] {
  const filtered = categories.filter((c) => c.slug !== "san-pham");

  const catalogChildren: NavNode[] = filtered
    .filter((c) => c.slug !== "tin-tuc" && c.slug !== "blog")
    .map((cat) => ({
      key: "group-" + cat.slug,
      label: cat.name,
      href: pathForCategory(cat.slug),
      children: (cat.children || []).map((sub) => ({
        key: "group-" + sub.slug,
        label: sub.name,
        // Nested path matches old desktop Menu findParentKey behavior
        href: pathForCategory(cat.slug) + "/" + sub.slug,
      })),
    }));

  return [
    {
      key: "catalog",
      label: "Danh mục sản phẩm",
      href: "/san-pham",
      children: catalogChildren,
    },
    ...filtered.map((cat) => ({
      key: "cat-" + cat.slug,
      label: cat.name,
      href: pathForCategory(cat.slug),
      children: (cat.children || []).map((sub) => ({
        key: "cat-" + cat.slug + "-" + sub.slug,
        label: sub.name,
        href: pathForCategory(cat.slug) + "/" + sub.slug,
      })),
    })),
  ];
}

/**
 * Category page sidebar tree.
 * href uses flat /{slug} like old FilterSidebar router.push('/'+key)
 * so open/selected sync via last slug of router.query.slug.
 */
export function buildCategoryTree(categories: Category[]): CategoryNode[] {
  return categories
    .filter(
      (c) =>
        c.slug !== "san-pham" && c.slug !== "tin-tuc" && c.slug !== "blog"
    )
    .map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      href: pathForCategory(cat.slug),
      children: (cat.children || []).map((sub) => ({
        slug: sub.slug,
        name: sub.name,
        href: pathForCategory(sub.slug),
      })),
    }));
}

export function isNavActive(href: string, asPath: string) {
  if (!href || href === "#") return false;
  if (href === "/") return asPath === "/";
  return asPath === href || asPath.startsWith(href + "/");
}

export function lastSlugFromQuery(
  slug: string | string[] | undefined
): string | undefined {
  if (!slug) return undefined;
  const arr = Array.isArray(slug) ? slug : [slug];
  if (!arr.length) return undefined;
  return String(arr[arr.length - 1]);
}

/** Parent slug containing the selected leaf — for openKeys. */
export function findParentSlug(
  nodes: CategoryNode[],
  selected?: string
): string | undefined {
  if (!selected) return undefined;
  for (const n of nodes) {
    if (n.slug === selected) return n.slug;
    if (n.children?.some((c) => c.slug === selected)) return n.slug;
  }
  return undefined;
}

export function findCategoryNode(
  nodes: CategoryNode[],
  slug: string
): CategoryNode | undefined {
  for (const n of nodes) {
    if (n.slug === slug) return n;
    const kid = n.children?.find((c) => c.slug === slug);
    if (kid) return kid;
  }
  return undefined;
}
