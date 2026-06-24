'use client';

import Link from 'next/link';
import { Scan } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ScanHistoryContent from './scan-history/_components/ScanHistoryContent';
import InquiriesContent from '../../(admin)/admin/inquiries/_components/InquiriesContent';
import DashboardNoticeBoard from './_components/DashboardNoticeBoard';
import RecentScanSummary from './_components/RecentScanSummary';
import LanguageScanDistribution from './_components/LanguageScanDistribution';
import { postDetail } from '@/lib/members';

export default function DashboardPage() {
   const router = useRouter();
   const [dashboardData, setDashboardData] = useState<any>(null);

   useEffect(() => {
      const fetchData = async () => {
         try {
            const storedUser = localStorage.getItem('user');
            const token = localStorage.getItem('token') || undefined;
            console.log('로컬스토리지 로드 완료:', storedUser, token);

            const result = await postDetail(storedUser, token);
            console.log('백엔드 응답 결과:', result);

            // 🚀 5. 받아온 데이터를 state에 쏙 집어넣습니다.
            setDashboardData(result.data);
         } catch (error) {
            console.error('데이터 로딩 실패:', error);
         }
      };

      fetchData();
   }, []);

   return (
      <div className="flex flex-col gap-6">
         {/* Page Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold">대시보드</h1>
               <p className="text-muted-foreground text-sm">홈 / 대시보드</p>
            </div>
         </div>

         <div className="grid grid-cols-12 gap-6">
            {/* Left Column */}
            <div className="col-span-9 flex flex-col gap-6">
               {/* Profile & Stats Row */}
               <div className="grid grid-cols-2 gap-6">
                  {/* Profile Card */}
                  <div className="bg-card rounded-lg border border-border p-5">
                     <h3 className="font-semibold mb-4">내 프로필</h3>
                     <div className="flex items-start gap-4">
                        <div className="flex-1">
                           <h4 className="font-semibold text-lg">{dashboardData?.name}</h4>
                           <p className="text-sm text-muted-foreground">{dashboardData?.id}</p>
                           <div className="mt-3 grid text-sm">
                              <div>
                                 <span className="text-muted-foreground">소속:</span>{' '}
                                 <span className="font-medium">{dashboardData?.organization}</span>
                              </div>
                              <br />
                              <div>
                                 <span className="text-muted-foreground">최근 로그인:</span>{' '}
                                 <span>{dashboardData?.lastLoginAt}</span>
                              </div>
                           </div>
                           <button
                              onClick={() => router.push('/dashboard/mypage')}
                              className="mt-4 w-full py-2 border border-border rounded-md text-sm font-medium hover:bg-muted transition-colors">
                              프로필 관리
                           </button>
                        </div>
                     </div>
                  </div>

                  {/* Recent Scan Summary */}
                  <RecentScanSummary />
               </div>
               {/* Scan History Table */}
               <ScanHistoryContent pageSize={5} />
               {/* Inquiry History */}
               <InquiriesContent pageSize={5} />
            </div>

            {/* Right Column */}
            <div className="col-span-3 flex flex-col gap-6">
               {/* Quick Actions */}
               <div className="bg-card rounded-lg border border-border p-5">
                  <h3 className="font-semibold mb-4">빠른 작업</h3>
                  <div className="flex flex-col gap-2">
                     <Link
                        href="/dashboard/scan"
                        className="flex items-center gap-3 p-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                        <Scan className="size-5" />
                        <span className="font-medium">새 스캔 시작</span>
                     </Link>
                  </div>
               </div>

               {/* Language Distribution */}
               <LanguageScanDistribution />

               {/* Policy Compliance */}

               {/* Recent Announcements */}
               <DashboardNoticeBoard />
            </div>
         </div>
      </div>
   );
}
