import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Calendar, ChevronRight } from "lucide-react";
import handleAPI from "@/apis/handleAPI";
import CategoryLayout from "@/layouts/CategoryLayout";
import Blog from "@/models/Blog";
import PageHero from "@/components/common/PageHero";
import Container from "@/components/common/Container";
import { cn } from "@/lib/utils";

const fetchBlogBySlug = async (slug: string) => {
  try {
    return await handleAPI("/api/blogs/slug/" + slug, "get");
  } catch (error) {
    console.error("Error fetching Blog:", error);
    return null;
  }
};

const fetchLatestBlogs = async () => {
  try {
    const res: any = await handleAPI("/api/blogs?page=1" + "&limit=6", "get");
    return res?.data || [];
  } catch {
    return [];
  }
};

const BlogDetailPage = () => {
  const router = useRouter();
  const { slug } = router.query;
  const [blog, setBlog] = useState<Blog | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [blogRes, latestRes]: any = await Promise.all([
        fetchBlogBySlug(slug as string),
        fetchLatestBlogs(),
      ]);
      if (!cancelled) {
        if (blogRes) setBlog(blogRes);
        else setBlog(null);
        setRelatedBlogs(latestRes || []);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const crumbs = [
    { label: "Trang chủ", href: "/" },
    { label: "Tin tức", href: "/tin-tuc" },
    { label: blog?.title || "Chi tiết" },
  ];

  if (loading) {
    return (
      <CategoryLayout>
        <PageHero title="Tin tức" crumbs={crumbs} />
        <Container className="py-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="h-8 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="aspect-[16/9] animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="lg:col-span-4">
              <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          </div>
        </Container>
      </CategoryLayout>
    );
  }

  if (!blog) {
    return (
      <CategoryLayout>
        <PageHero title="Không tìm thấy" crumbs={crumbs} />
        <Container className="py-16 text-center">
          <p className="text-lg font-bold text-slate-900">
            Không tìm thấy bài viết
          </p>
          <Link
            href="/tin-tuc"
            className="mt-4 inline-flex text-sm font-semibold text-brand-700 hover:underline"
          >
            ← Về danh sách tin tức
          </Link>
        </Container>
      </CategoryLayout>
    );
  }

  const latest = relatedBlogs
    .filter((b) => b.published && b.id !== blog.id)
    .slice(0, 5);

  return (
    <CategoryLayout>
      <PageHero title={blog.title} crumbs={crumbs} />

      <Container className="py-6 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="min-w-0 lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(blog.createdAt).toLocaleDateString("vi-VN")}
              </span>
              {blog.author && (
                <span className="font-medium text-slate-600">
                  {blog.author}
                </span>
              )}
            </div>

            {blog.thumbnail && (
              <div className="mb-6 overflow-hidden rounded-2xl border border-slate-100 bg-white">
                <img
                  src={blog.thumbnail}
                  alt={blog.title}
                  className="mx-auto max-h-[480px] w-full object-contain object-center"
                />
              </div>
            )}

            <div
              className={cn(
                "prose prose-slate max-w-none",
                "prose-headings:font-bold prose-headings:tracking-tight",
                "prose-a:text-brand-700 prose-img:rounded-xl",
                "text-[15px] leading-relaxed md:text-base",
              )}
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </article>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 lg:sticky lg:top-24">
              <h3 className="m-0 text-sm font-bold text-slate-900">
                Bài viết mới nhất
              </h3>
              <ul className="mt-3 space-y-0 divide-y divide-slate-100">
                {latest.length === 0 ? (
                  <li className="py-4 text-sm text-slate-500">
                    Chưa có bài khác.
                  </li>
                ) : (
                  latest.map((b) => (
                    <li key={b.id}>
                      <Link
                        href={"/tin-tuc/" + b.slug}
                        className="group flex gap-3 py-3"
                      >
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white">
                          {b.thumbnail ? (
                            <img
                              src={b.thumbnail}
                              alt=""
                              className="h-full w-full object-contain object-center"
                            />
                          ) : null}
                        </div>
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 group-hover:text-brand-700">
                            {b.title}
                          </span>
                          <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                            {new Date(b.createdAt).toLocaleDateString("vi-VN")}
                            <ChevronRight className="h-3 w-3" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
              <Link
                href="/tin-tuc"
                className="mt-2 inline-flex text-sm font-semibold text-brand-700 hover:underline"
              >
                Xem tất cả tin tức
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </CategoryLayout>
  );
};

export default BlogDetailPage;
