/** Module-level nav/filter memory — survives FilterSidebar remounts on route change. */

export type RememberedFilters = {
  priceRange: [number, number];
  selectedBrands: number[];
  featured?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
};

const DEFAULT_PRICE: [number, number] = [0, 5000000];

let categoryOpenKeys: string[] = [];
let filters: RememberedFilters = {
  priceRange: DEFAULT_PRICE,
  selectedBrands: [],
};

export function getCategoryOpenKeys() {
  return categoryOpenKeys;
}

export function setCategoryOpenKeys(keys: string[]) {
  categoryOpenKeys = keys;
}

export function getRememberedFilters(): RememberedFilters {
  return filters;
}

export function setRememberedFilters(next: RememberedFilters) {
  filters = next;
}
