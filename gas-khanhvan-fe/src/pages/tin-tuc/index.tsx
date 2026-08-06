import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, User } from "lucide-react";
import CategoryLayout from "@/layouts/CategoryLayout";
import handleAPI from "@/apis/handleAPI";
import Blog from "@/models/Blog";
import PageHero from "@/components/common/PageHero";
import Container from "@/components/common/Container";
import FilterSideBar from "@/components/common/FilterSidebar";
import { cn } from "@/lib/utils";

function stripHtml(html: string) {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function BlogPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res: any = await handleAPI("/api/blogs", "get");
        if (!cancelled) setBlogs(res?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const published = blogs.filter((b) => b.published);

  return (
    <CategoryLayout>
      <PageHero
        title="Tin tức"
        crumbs={[{ label: "Trang chủ", href: "/" }, { label: "Tin tức" }]}
      />

      <Container className="py-6 md:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <FilterSideBar title="Danh mục sản phẩm" />
            </div>
          </aside>

          <div className="order-1 min-w-0 lg:order-2 lg:col-span-9">
            <h2 className="section-title mb-5">Bài viết mới</h2>

            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="overflow-hidden rounded-2xl border border-slate-100"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-slate-100" />
                    <div className="space-y-2 p-4">
                      <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : published.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center text-sm text-slate-500">
                Chưa có bài viết nào.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {published.map((blog) => {
                  const excerpt = stripHtml(blog.content).slice(0, 110);
                  return (
                    <Link
                      key={blog.id}
                      href={"/tin-tuc/" + blog.slug}
                      className={cn(
                        "group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white",
                        "transition-shadow hover:shadow-md hover:shadow-slate-900/5",
                      )}
                    >
                      {/* contain = show full banner content (no crop) */}
                      <div className="relative aspect-[4/3] overflow-hidden bg-white">
                        {blog.thumbnail ? (
                          <img
                            src={blog.thumbnail}
                            alt={blog.title}
                            className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.02]"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-slate-400">
                            Không có ảnh
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col border-t border-slate-100 p-4">
                        <h3 className="m-0 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 group-hover:text-brand-700">
                          {blog.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500">
                          {excerpt}
                          {excerpt.length >= 110 ? "…" : ""}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {blog.author || "Admin"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(blog.createdAt).toLocaleDateString(
                              "vi-VN",
                            )}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Container>
    </CategoryLayout>
  );
}
