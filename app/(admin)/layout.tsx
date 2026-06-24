import { MainLayout } from "@/components/main-layout"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MainLayout isAdmin>{children}</MainLayout>
}
