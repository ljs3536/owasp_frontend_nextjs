'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import AuthModal from './AuthModal';

export default function Header() {
   const router = useRouter();
   const [isScrolled, setIsScrolled] = useState(false);
   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
   const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
   const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
   const { isAuthenticated, user, logout } = useAuth();

   useEffect(() => {
      const handleScroll = () => {
         setIsScrolled(window.scrollY > 10);
      };
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
   }, []);

   // Close mobile menu on escape key
   useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
         if (e.key === 'Escape') {
            setIsMobileMenuOpen(false);
            setIsAuthModalOpen(false);
         }
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
   }, []);

   // Prevent body scroll when mobile menu is open
   useEffect(() => {
      if (isMobileMenuOpen) {
         document.body.style.overflow = 'hidden';
      } else {
         document.body.style.overflow = '';
      }
      return () => {
         document.body.style.overflow = '';
      };
   }, [isMobileMenuOpen]);

   const openAuthModal = useCallback((tab: 'login' | 'register') => {
      setAuthModalTab(tab);
      setIsAuthModalOpen(true);
      setIsMobileMenuOpen(false);
   }, []);

   const handleAuthModalClose = useCallback(() => {
      setIsAuthModalOpen(false);
   }, []);

   // const navItems = [
   //   { href: '/scan', label: '스캔', isPage: true },
   //   { href: '/sbom', label: 'SBOM', isPage: true },
   //   { href: '/trust', label: '근거', isPage: true },
   //   { href: '/#features', label: '기능' },
   //   { href: '/#supply-chain', label: '공급망' },
   //   { href: '/#demo', label: '데모' },
   //   { href: '/#pricing', label: '가격' },
   //   { href: '/#faq', label: 'FAQ' },
   // ]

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

                  {/* Desktop Navigation */}

                  {/* CTA Buttons - Desktop */}
                  <div className="hidden lg:flex items-center gap-3">
                     {isAuthenticated ? (
                        <>
                           <Link
                              href="/dashboard"
                              data-testid="header-dashboard-link"
                              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-md">
                              대시보드
                           </Link>
                           <button
                              onClick={() => router.push('/settings')}
                              data-testid="header-settings-link"
                              className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-md">
                              <span className="w-8 h-8 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center text-brand-600">
                                 {user?.name?.charAt(0).toUpperCase() || 'U'}
                              </span>
                           </button>
                        </>
                     ) : (
                        <>
                           <button
                              onClick={() => openAuthModal('login')}
                              data-testid="open-login-modal"
                              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-md">
                              로그인
                           </button>
                        </>
                     )}
                  </div>

                  {/* Mobile Menu Button */}
                  <button
                     onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                     className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
                     aria-expanded={isMobileMenuOpen}
                     aria-controls="mobile-menu"
                     aria-label={isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}>
                     {isMobileMenuOpen ? (
                        <svg
                           className="w-6 h-6"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                           aria-hidden="true">
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                           />
                        </svg>
                     ) : (
                        <svg
                           className="w-6 h-6"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                           aria-hidden="true">
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 6h16M4 12h16M4 18h16"
                           />
                        </svg>
                     )}
                  </button>
               </div>

               {/* Mobile Menu */}
               <div
                  id="mobile-menu"
                  className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
                     isMobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  role="navigation"
                  aria-label="모바일 네비게이션">
                  <nav className="py-4 border-t border-slate-200 dark:border-slate-800">
                     {/* Mobile Auth Section */}
                     <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
                        {isAuthenticated ? (
                           <div className="flex flex-col gap-2 px-4">
                              <Link
                                 href="/dashboard"
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className="flex items-center gap-3 py-3 text-base font-medium text-slate-900 dark:text-white">
                                 <span className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center text-brand-600 font-semibold">
                                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                                 </span>
                                 <div>
                                    <p className="font-medium">{user?.name}</p>
                                    <p className="text-sm text-slate-500">{user?.email}</p>
                                 </div>
                              </Link>
                              <Link
                                 href="/dashboard"
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className="btn-primary text-base text-center py-3">
                                 대시보드로 이동
                              </Link>
                              <Link
                                 href="/settings"
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className="btn-secondary text-base text-center py-3">
                                 설정
                              </Link>
                              <button
                                 onClick={() => {
                                    logout();
                                    setIsMobileMenuOpen(false);
                                 }}
                                 className="text-base font-medium text-red-600 hover:text-red-700 py-3 text-center">
                                 로그아웃
                              </button>
                           </div>
                        ) : (
                           <div className="flex flex-col gap-2 px-4">
                              <button
                                 onClick={() => openAuthModal('register')}
                                 className="btn-primary text-base text-center py-3">
                                 무료 체험 시작
                              </button>
                              <button
                                 onClick={() => openAuthModal('login')}
                                 className="btn-secondary text-base text-center py-3">
                                 로그인
                              </button>
                           </div>
                        )}
                     </div>
                  </nav>
               </div>
            </div>
         </header>

         {/* Mobile Menu Overlay */}
         {isMobileMenuOpen && (
            <div
               className="fixed inset-0 bg-black/20 z-40 lg:hidden"
               onClick={() => setIsMobileMenuOpen(false)}
               aria-hidden="true"
            />
         )}

         {/* Auth Modal */}
         <AuthModal isOpen={isAuthModalOpen} onClose={handleAuthModalClose} defaultTab={authModalTab} />
      </>
   );
}
