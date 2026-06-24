'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
   Shield,
   LayoutDashboard,
   Scan,
   FolderClosed,
   AlertTriangle,
   FileText,
   BookOpen,
   Settings,
   Users,
   MessageSquare,
   Bell,
   ChevronLeft,
   ChevronRight,
   User,
} from 'lucide-react';
import { useState } from 'react';

interface NavItem {
   title: string;
   href: string;
   icon: React.ElementType;
   children?: NavItem[];
}

const userNavItems: NavItem[] = [
   { title: '대시보드', href: '/dashboard/', icon: LayoutDashboard },
   { title: '스캔', href: '/dashboard/scan', icon: Scan },
   { title: '스캔이력', href: '/dashboard/scan-history', icon: FolderClosed },
   { title: '문의이력', href: '/dashboard/inquiries', icon: MessageSquare },
   { title: '공지사항', href: '/dashboard/notices', icon: Bell },
   { title: '마이페이지', href: '/dashboard/mypage', icon: User },
];

const adminNavItems: NavItem[] = [
   { title: '대시보드', href: '/admin/dashboard', icon: LayoutDashboard },
   { title: '회원관리', href: '/admin/members', icon: Users },
   { title: '스캔이력', href: '/admin/scan-history', icon: FolderClosed },
   { title: '문의이력', href: '/admin/inquiries', icon: MessageSquare },
   { title: '공지사항', href: '/admin/announcements', icon: Bell },
   { title: '마이페이지', href: '/dashboard/mypage', icon: User },
];

interface SidebarNavProps {
   isAdmin?: boolean;
}

export function SidebarNav({ isAdmin = false }: SidebarNavProps) {
   const pathname = usePathname();
   const [collapsed, setCollapsed] = useState(false);
   const navItems = isAdmin ? adminNavItems : userNavItems;

   return (
      <aside
         className={cn(
            'flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300',
            collapsed ? 'w-16' : 'w-56',
         )}>
         {/* Logo */}
         <div className="flex items-center gap-2 px-4 py-5 border-b border-sidebar-border">
            <Shield className="size-7 text-sidebar-primary flex-shrink-0" />
            {!collapsed && <span className="font-semibold text-lg truncate">보안 스캐너</span>}
         </div>

         {/* Navigation */}
         <nav className="flex-1 py-4 overflow-y-auto">
            <ul className="flex flex-col gap-1 px-2">
               {navItems.map(item => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  const Icon = item.icon;

                  return (
                     <li key={item.href}>
                        <Link
                           href={item.href}
                           className={cn(
                              'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                              isActive
                                 ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                 : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                           )}
                           title={collapsed ? item.title : undefined}>
                           <Icon className="size-5 flex-shrink-0" />
                           {!collapsed && <span>{item.title}</span>}
                        </Link>
                     </li>
                  );
               })}
            </ul>
         </nav>

         {/* User section */}
         <div className="border-t border-sidebar-border p-4">
            {/* Collapse button */}
            <button
               onClick={() => setCollapsed(!collapsed)}
               className="flex items-center justify-center w-full py-2 rounded-md text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors">
               {collapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
               {!collapsed && <span className="ml-2 text-sm">메뉴 접기</span>}
            </button>
         </div>
      </aside>
   );
}
