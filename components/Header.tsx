'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import AuthModal from './AuthModal';

export default function Header() {
   const router = useRouter();
   const [isScrolled, setIsScrolled] = useState(false);
   const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
   const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
   const { isAuthenticated, user } = useAuth();

   // 스크롤 감지
   useEffect(() => {
      const handleScroll = () => {
         setIsScrolled(window.scrollY > 10);
      };
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
   }, []);

   // Escape 키 누르면 모달 닫기
   useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
         if (e.key === 'Escape') {
            setIsAuthModalOpen(false);
         }
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
   }, []);

   const openAuthModal = useCallback((tab: 'login' | 'register') => {
      setAuthModalTab(tab);
      setIsAuthModalOpen(true);
   }, []);

   const handleAuthModalClose = useCallback(() => {
      setIsAuthModalOpen(false);
   }, []);

   return (
      <>
         <header
            role="banner"
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
               isScrolled ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg shadow-lg' : 'bg-transparent'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="flex items-center justify-between h-16 lg:h-20">
                  {/* Logo */}
                  <Link href="/" className="flex items-center gap-3 group" aria-label="Security Scanner 홈으로 이동">
                     <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-brand-500/30 transition-shadow">
                           <svg
                              className="w-6 h-6 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true">
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                              />
                           </svg>
                        </div>
                        <div
                           className="absolute -top-1 -right-1 w-3 h-3 bg-accent-500 rounded-full border-2 border-white dark:border-slate-900"
                           aria-hidden="true"></div>
                     </div>
                     <div className="hidden sm:block">
                        <span className="text-xl font-bold text-slate-900 dark:text-white">Security Scanner</span>
                        <p className="text-xs text-slate-500 dark:text-slate-400">AI-Powered Vulnerability Detection</p>
                     </div>
                  </Link>

                  {/* ⚡ 오른쪽 인증 영역 (반응형 hidden 유틸리티를 제거하여 언제나 노출) */}
                  <div className="flex items-center gap-2 sm:gap-3">
                     {isAuthenticated ? (
                        <>
                           {/* 대시보드는 큰 화면(lg)에서만 배치하여 모바일 공간 확보 */}
                           <Link
                              href="/dashboard"
                              data-testid="header-dashboard-link"
                              className="hidden lg:inline-block text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-md">
                              대시보드
                           </Link>

                           {/* 사용자 아바타 (클릭 시 마이페이지/설정으로 이동) */}
                           <button
                              onClick={() => router.push('/settings')}
                              data-testid="header-settings-link"
                              aria-label="설정 페이지로 이동"
                              className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 bg-brand-100 dark:bg-brand-900/30 rounded-full text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-transform active:scale-95">
                              <span className="text-sm font-semibold">
                                 {user?.name?.charAt(0).toUpperCase() || 'U'}
                              </span>
                           </button>
                        </>
                     ) : (
                        <>
                           {/* 로그인 버튼 (모바일/데스크톱 공용 배치) */}
                           <button
                              onClick={() => openAuthModal('login')}
                              data-testid="open-login-modal"
                              className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-brand-500">
                              로그인
                           </button>
                        </>
                     )}
                  </div>
               </div>
            </div>
         </header>

         {/* Auth Modal */}
         <AuthModal isOpen={isAuthModalOpen} onClose={handleAuthModalClose} defaultTab={authModalTab} />
      </>
   );
}
