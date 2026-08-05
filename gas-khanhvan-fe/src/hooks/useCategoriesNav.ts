import { useEffect, useState } from "react";
import Category from "@/models/Category";
import { getCategories } from "@/lib/categories";
import { buildNavFromCategories, NavNode } from "@/lib/nav";

export function useCategoriesNav() {
  const [items, setItems] = useState<NavNode[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await getCategories();
        if (!cancelled) {
          setCategories(list);
          setItems(buildNavFromCategories(list));
        }
      } catch (e) {
        console.error("Failed to load categories:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, categories, loading };
}
