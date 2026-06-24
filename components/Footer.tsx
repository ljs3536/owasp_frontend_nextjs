'use client';

import Link from 'next/link';

export default function Footer() {
   const currentYear = new Date().getFullYear();

   return (
      <footer className="bg-slate-900 text-slate-400">
         {/* Main Footer */}
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 lg:gap-12">
               {/* Brand */}
               <div className="col-span-2">
                  <Link href="/" className="flex items-center gap-3 mb-4">
                     <div className="w-10 h-10 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                           />
                        </svg>
                     </div>
                     <span className="text-xl font-bold text-white">Security Scanner</span>
                  </Link>
                  <p className="text-sm mb-6 max-w-xs">
                     근거 기반 검증과 재현 가능한 SARIF/HTML/JSON 리포트를 제공합니다.
                  </p>
               </div>
            </div>
         </div>

         {/* Bottom Bar */}
         <div className="border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
               <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4 text-sm">
                     <span>© {currentYear} Security Scanner. All rights reserved.</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                     <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                           <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span>시스템 정상</span>
                     </div>
                     <span className="text-slate-600">|</span>
                     <span>한국어 🇰🇷</span>
                  </div>
               </div>
            </div>
         </div>
      </footer>
   );
}
