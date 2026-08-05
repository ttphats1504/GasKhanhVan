import handleAPI from "@/apis/handleAPI";
import Category from "@/models/Category";

let cache: Category[] | null = null;
let inflight: Promise<Category[]> | null = null;

/** One fetch shared by header nav + category sidebar across page navigations. */
export async function getCategories(): Promise<Category[]> {
  if (cache) return cache;
  if (!inflight) {
    inflight = (async () => {
      const res: any = await handleAPI("/api/categories", "get");
      const list = (Array.isArray(res) ? res : res?.data || []) as Category[];
      cache = list;
      return list;
    })().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

export function getCachedCategories(): Category[] | null {
  return cache;
}
