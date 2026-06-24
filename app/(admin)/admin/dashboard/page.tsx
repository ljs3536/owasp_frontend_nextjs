'use client';

import ScanHistoryContent from '@/app/(admin)/admin/scan-history/_components/ScanHistoryContent';
import InquiriesContent from '../inquiries/_components/InquiriesContent';
import DashboardNoticeBoard from './_components/DashboardNoticeBoard';
import RecentScanSummary from './_components/RecentScanSummary';
import LanguageScanDistribution from './_components/LanguageScanDistribution';

export default function DashboardPage() {
   return (
      <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full p-1">
         {/* 🎯 1. 페이지 헤더 구역 (고급스러운 레이아웃 정돈) */}
         <div className="flex items-center justify-between pb-2 border-b border-border/60">
            <div>
               <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">대시보드</h1>
               <p className="text-muted-foreground text-xs mt-0.5 md:text-sm">홈 / 대시보드</p>
            </div>
            {/* 필요 시 여기에 '새로고침' 버튼이나 '기간 필터' 등을 배치하기 좋습니다 */}
         </div>

         {/* 📊 2. 메인 12그리드 구조 (모바일: 1열 / 데스크톱: 9:3 분할 대응) */}
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 🖥️ Left Column (col-span-9): 코어 모니터링 영역 */}
            <div className="lg:col-span-9 flex flex-col gap-6 w-full">
               {/* 상단 스코어 보드는 가로로 시원하게 꽉 채우는 편이 훨씬 직관적입니다 */}
               <div className="w-full">
                  <RecentScanSummary />
               </div>

               {/* 스캔 내역 테이블 섹션 */}
               <div className="bg-card rounded-xl border border-border/80 shadow-sm overflow-hidden">
                  <ScanHistoryContent pageSize={5} />
               </div>

               {/* 문의 내역 히스토리 섹션 */}
               <div className="bg-card rounded-xl border border-border/80 shadow-sm overflow-hidden">
                  <InquiriesContent pageSize={5} />
               </div>
            </div>

            {/* 📱 Right Column (col-span-3): 사이드 통계 및 위젯 영역 */}
            <div className="lg:col-span-3 flex flex-col gap-6 w-full lg:sticky lg:top-6">
               {/* 언어별 분포 도넛 차트 */}
               <div className="h-full">
                  <LanguageScanDistribution />
               </div>

               {/* 최근 공지사항 보드 */}
               <div className="h-full">
                  <DashboardNoticeBoard />
               </div>
            </div>
         </div>
      </div>
   );
}
