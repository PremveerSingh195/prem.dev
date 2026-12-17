import type { Metadata } from "next";
import { AdminStudio } from "@/components/admin-studio";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { isAdminAuthenticated, isAuthConfigured } from "@/lib/auth";
import { getAllPostsForAdmin } from "@/lib/blog";
import { isMongoConfigured } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const authConfigured = isAuthConfigured();
  const dbConfigured = isMongoConfigured();

  const initialData = authenticated
    ? await getAllPostsForAdmin()
    : { posts: [], dbConfigured, dbError: undefined };

  return (
    <main>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Admin" }]} />

      <AdminStudio
        initialAuthenticated={authenticated}
        authConfigured={authConfigured}
        dbConfigured={initialData.dbConfigured}
        dbError={initialData.dbError}
        initialPosts={initialData.posts}
      />
    </main>
  );
}
