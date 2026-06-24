'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react';
import { postScanStatistics, postSummary } from '@/lib/scans'; // postSummary 임포트 확인하세요!

// 💡 1. 첫 번째 API: 핵심 스코어 요약 데이터 인터페이스
interface ScanSummary {
   scanCount: { value: number; changeRate: string };
   totalFilesScanned: { value: number; changeRate: string };
   totalIssues: { value: number; changeRate: string };
}

// 💡 2. 두 번째 API: 취약점 등급 분포 데이터 인터페이스
interface ScanStatistics {
   issuesCritical: number;
   issuesHigh: number;
   issuesMedium: number;
   issuesLow: number;
   scanCountByLanguage: Array<{ language: string; scanCount: number }>;
}

export default function RecentScanSummary() {
   const [summary, setSummary] = useState<ScanSummary | null>(null);
   const [stats, setStats] = useState<ScanStatistics | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      const fetchAllDashboardData = async () => {
         setIsLoading(true);
         try {
            const token = localStorage.getItem('token');

            // ⚡ 두 API를 병렬(Promise.all)로 처리하여 로딩 속도 최적화
            const [summaryRes, statsRes] = await Promise.all([postSummary(token), postScanStatistics(token)]);

            // 스커어 데이터 바인딩
            if (summaryRes && summaryRes.success) {
               setSummary(summaryRes.data);
            }

            // 분포 통개 데이터 바인딩
            if (statsRes && statsRes.success) {
               setStats(statsRes.data);
            }
         } catch (error) {
            console.error('대시보드 통계 데이터를 가져오는데 실패했습니다:', error);
         } finally {
            setIsLoading(false);
         }
      };

      fetchAllDashboardData();
   }, []);

   if (isLoading) {
      return (
         <div className="bg-card rounded-xl border border-border p-5 h-[240px] flex items-center justify-center text-sm text-muted-foreground animate-pulse">
            스캔 요약 데이터를 로딩 중입니다...
         </div>
      );
   }

   // 📊 데이터 가공 및 예외 방어 (Fallback)
   const critical = stats?.issuesCritical || 0;
   const high = stats?.issuesHigh || 0;
   const medium = stats?.issuesMedium || 0;
   const low = stats?.issuesLow || 0;
   const totalIssuesCalculated = critical + high + medium + low;

   // 위험도별 백분율 계산 함수
   const getPercent = (value: number) =>
      totalIssuesCalculated > 0 ? ((value / totalIssuesCalculated) * 100).toFixed(1) : '0.0';

   // 화살표 부호에 따라 텍스트 컬러 분기하는 헬퍼 함수 (▲ 이면 green, ▼ 이면 red)
   const renderChangeRate = (rateString: string) => {
      if (!rateString) return null;
      const isUp = rateString.includes('▲');
      const isDown = rateString.includes('▼');

      const textColor = isUp ? 'text-green-600' : isDown ? 'text-red-600' : 'text-muted-foreground';
      const Icon = isUp ? TrendingUp : TrendingDown;

      return (
         <p className={`text-[10px] ${textColor} flex items-center gap-0.5 mt-0.5 font-semibold`}>
            <Icon className="size-3" /> {rateString.replace(/[▲▼]/g, '')}
         </p>
      );
   };

   return (
      <div className="bg-card rounded-xl border border-border shadow-sm p-5 flex flex-col justify-between">
         {/* 🎯 1. 헤더 구역 */}
         <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-foreground flex items-center gap-2">
               최근 스캔 요약 <span className="text-muted-foreground font-normal text-xs">(최근 30일)</span>
            </h3>
         </div>

         {/* 📊 2. 상단 핵심 스코어 보드 (새로운 API 값 매핑) */}
         <div className="grid grid-cols-3 gap-4 border-b border-border/50 pb-4">
            {/* 총 스캔 수 */}
            <div className="space-y-1">
               <p className="text-2xl font-bold tracking-tight text-foreground">
                  {summary?.scanCount?.value.toLocaleString() || 0}
               </p>
               <p className="text-xs font-medium text-muted-foreground">총 스캔 수</p>
               {summary?.scanCount?.changeRate && renderChangeRate(summary.scanCount.changeRate)}
            </div>

            {/* 총 점검 파일 */}
            <div className="space-y-1 border-x border-border/40 px-2">
               <p className="text-2xl font-bold tracking-tight text-foreground">
                  {summary?.totalFilesScanned?.value.toLocaleString() || 0}
               </p>
               <p className="text-xs font-medium text-muted-foreground">총 점검 파일</p>
               {summary?.totalFilesScanned?.changeRate && renderChangeRate(summary.totalFilesScanned.changeRate)}
            </div>

            {/* 발견 취약점 */}
            <div className="space-y-1">
               <p className="text-2xl font-bold tracking-tight text-destructive">
                  {summary?.totalIssues?.value.toLocaleString() || 0}
               </p>
               <p className="text-xs font-medium text-muted-foreground">발견 취약점</p>
               {summary?.totalIssues?.changeRate && renderChangeRate(summary.totalIssues.changeRate)}
            </div>
         </div>

         {/* ⚠️ 3. 하단 위험도별 발견 취약점 분포 구역 */}
         <div className="mt-4 space-y-3">
            <p className="text-xs font-semibold text-foreground/90">위험도별 발견 취약점 분포</p>

            {/* 멀티 컬러 인디케이터 바 */}
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden flex">
               {critical > 0 && (
                  <div
                     className="bg-red-500 h-full transition-all"
                     style={{ width: `${getPercent(critical)}%` }}
                     title="치명"
                  />
               )}
               {high > 0 && (
                  <div
                     className="bg-orange-500 h-full transition-all"
                     style={{ width: `${getPercent(high)}%` }}
                     title="높음"
                  />
               )}
               {medium > 0 && (
                  <div
                     className="bg-yellow-500 h-full transition-all"
                     style={{ width: `${getPercent(medium)}%` }}
                     title="중간"
                  />
               )}
               {low > 0 && (
                  <div
                     className="bg-blue-500 h-full transition-all"
                     style={{ width: `${getPercent(low)}%` }}
                     title="낮음"
                  />
               )}
               {totalIssuesCalculated === 0 && <div className="bg-emerald-500 h-full w-full" title="취약점 없음" />}
            </div>

            {/* 수치 라벨 구역 */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs font-medium pt-1">
               <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                     <span className="size-2 rounded-full bg-red-500" /> 치명
                  </span>
                  <span className="text-foreground font-mono">
                     {critical} <span className="text-[11px] text-muted-foreground">({getPercent(critical)}%)</span>
                  </span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                     <span className="size-2 rounded-full bg-orange-500" /> 높음
                  </span>
                  <span className="text-foreground font-mono">
                     {high} <span className="text-[11px] text-muted-foreground">({getPercent(high)}%)</span>
                  </span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                     <span className="size-2 rounded-full bg-yellow-500" /> 중간
                  </span>
                  <span className="text-foreground font-mono">
                     {medium} <span className="text-[11px] text-muted-foreground">({getPercent(medium)}%)</span>
                  </span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                     <span className="size-2 rounded-full bg-blue-500" /> 낮음
                  </span>
                  <span className="text-foreground font-mono">
                     {low} <span className="text-[11px] text-muted-foreground">({getPercent(low)}%)</span>
                  </span>
               </div>
            </div>
         </div>
      </div>
   );
}
