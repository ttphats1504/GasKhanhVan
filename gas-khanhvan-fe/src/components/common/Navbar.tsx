import DesktopNav from "@/components/nav/DesktopNav";
import { useCategoriesNav } from "@/hooks/useCategoriesNav";

const Navbar = () => {
  const { items } = useCategoriesNav();
  if (!items.length) return null;
  return <DesktopNav items={items} />;
};

export default Navbar;
