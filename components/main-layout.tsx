"use client";

import { SidebarNav } from "@/components/sidebar-nav";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Cookies from "js-cookie";

interface MainLayoutProps {
  children: React.ReactNode;
  isAdmin?: boolean;
}

export function MainLayout({ children, isAdmin = false }: MainLayoutProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const handleLogout = async () => {
    try {
      const confirmLogout = confirm("로그아웃 하시겠습니까?");
      if (confirmLogout) {
        try {
          await logout();
        } catch (apiError) {
          console.error("백엔드 로그아웃 API 호출 실패:", apiError);
        } finally {
          Cookies.remove("token", { path: "/" });
          Cookies.remove("role", { path: "/" });
          localStorage.clear();

          // 💡 팁: router.replace 대신 window.location.href를 쓰면 완전히 새로고침되면서 상태가 초기화되어 더 안전합니다.
          window.location.href = "/";
          alert("로그아웃되었습니다.");
        }
      }
    } catch (error) {
      console.error("로그아웃 중 오류 발생:", error);
    }
  };

  return (
    // 💡 [수정] 최상단 부모 창에 min-w-[1000px] 추가 및 overflow-x-auto로 가로 스크롤 허용
    <div className="flex h-screen w-full min-w-[1000px] bg-background overflow-x-auto">
      {/* 사이드바 영역 */}
      <SidebarNav isAdmin={isAdmin} />

      {/* 메인 콘텐츠 감싸는 영역 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-3 bg-card border-b border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>홈</span>
            <span>/</span>
            <span className="text-foreground font-medium">
              {isAdmin ? "관리자" : "사용자"}
            </span>
          </div>
          <div className="flex items-center">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-200 group border border-transparent hover:border-red-500/20"
              title="로그아웃"
            >
              <LogOut
                size={16}
                className="transform group-hover:translate-x-0.5 transition-transform duration-200"
              />
              <span className="text-xs">로그아웃</span>
            </button>
          </div>
        </header>

        {/* Main content */}
        {/* 💡 [수정] 본문 영역도 스크롤 시 찌그러지지 않도록 w-full과 함께 내부 최소 공간 확보 */}
        <main className="flex-1 overflow-auto p-6 w-full">{children}</main>
      </div>
    </div>
  );
}
