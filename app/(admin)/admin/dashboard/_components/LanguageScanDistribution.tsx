'use client';

import { useEffect, useState } from 'react';
import { postScanStatistics } from '@/lib/scans';

interface LanguageStat {
   language: string;
   scanCount: number;
}

interface ScanStatistics {
   issuesCritical: number;
   issuesHigh: number;
   issuesMedium: number;
   issuesLow: number;
   scanCountByLanguage: LanguageStat[];
}

// 언어별 고정 테마 컬러 및 포맷팅 맵
const LANGUAGE_CONFIG: Record<string, { label: string; color: string }> = {
   python: { label: 'Python', color: '#fd7d05' }, // blue-500
   java: { label: 'Java', color: '#22c55e' }, // green-500
   javascript: { label: 'JavaScript', color: '#eab308' }, // yellow-500
   etc: { label: '기타', color: '#94a3b8' }, // slate-400
};

export default function LanguageScanDistribution() {
   const [stats, setStats] = useState<ScanStatistics | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      const fetchDistribution = async () => {
         setIsLoading(true);
         try {
            const token = localStorage.getItem('token');
            const response = await postScanStatistics(token);

            if (response && response.success) {
               setStats(response.data);
            }
         } catch (error) {
            console.error('언어별 분포 데이터를 가져오는데 실패했습니다:', error);
         } finally {
            setIsLoading(false);
         }
      };

      fetchDistribution();
   }, []);

   if (isLoading) {
      return (
         <div className="bg-card rounded-xl border border-border p-5 h-[320px] flex items-center justify-center text-sm text-muted-foreground animate-pulse">
            언어별 분포 데이터를 로딩 중입니다...
         </div>
      );
   }

   // 🧮 SVG 도넛 차트 동적 연산을 위한 기본 값 세팅
   const languages = stats?.scanCountByLanguage || [];
   const totalScans = languages.reduce((acc, curr) => acc + curr.scanCount, 0);

   // 반지름이 14인 원의 정확한 실제 둘레 (2 * PI * r)
   const SVG_CIRCUMFERENCE = 2 * Math.PI * 14;

   let accumulatedPercent = 0; // 누적 백분율 저장 (offset 계산용)

   // 💡 렌더링에 사용할 언어 리스트 데이터 가공
   const chartData = languages.map(item => {
      const langKey = item.language.toLowerCase();
      const config = LANGUAGE_CONFIG[langKey] || LANGUAGE_CONFIG['etc'];

      const percent = totalScans > 0 ? (item.scanCount / totalScans) * 100 : 0;

      // SVG strokeDasharray와 strokeDashoffset 구하기
      const strokeDasharray = `${(percent / 100) * SVG_CIRCUMFERENCE} ${SVG_CIRCUMFERENCE}`;
      const strokeDashoffset = `-${(accumulatedPercent / 100) * SVG_CIRCUMFERENCE}`;

      // 다음 조각의 시작점을 위해 현재 퍼센트 누적
      accumulatedPercent += percent;

      return {
         name: config.label,
         count: item.scanCount,
         percent: percent.toFixed(1),
         color: config.color,
         strokeDasharray,
         strokeDashoffset,
      };
   });

   return (
      <div className="bg-card rounded-xl border border-border p-5 flex flex-col justify-between shadow-sm ">
         {/* 타이틀 영역 */}
         <h3 className="font-bold text-base text-foreground flex items-center gap-2 mb-4">
            언어별 스캔 분포 <span className="text-muted-foreground font-normal text-xs">(최근 30일)</span>
         </h3>

         {/* 🍩 동적 SVG 도넛 차트 구역 */}
         <div className="flex items-center justify-center mb-6">
            <div className="relative size-36">
               {' '}
               {/* 살짝 크기 키움 */}
               <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                  {/* 배경 회색 원 */}
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#e5e7eb" strokeWidth="4" />

                  {/* API 데이터 기반 동적 조각들 매핑 */}
                  {chartData.map((data, idx) => (
                     <circle
                        key={`circle-${idx}`}
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke={data.color}
                        strokeWidth="4"
                        strokeDasharray={data.strokeDasharray}
                        strokeDashoffset={data.strokeDashoffset}
                        className="transition-all duration-500 ease-out"
                     />
                  ))}
               </svg>
               {/* 차트 중앙 총합 가공 레이블 */}
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-foreground tracking-tight">
                     {totalScans.toLocaleString()}
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground">총 스캔 수</span>
               </div>
            </div>
         </div>

         {/* 📋 하단 인디케이터 라벨 리스트 구역 */}
         <div className="flex flex-col gap-2.5 text-sm font-medium">
            {chartData.length === 0 ? (
               <p className="text-xs text-center text-muted-foreground py-2">스캔된 내역이 없습니다.</p>
            ) : (
               chartData.map((data, idx) => (
                  <div key={`label-${idx}`} className="flex items-center justify-between group">
                     <span className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors">
                        <span
                           className="size-2 rounded-full transition-transform group-hover:scale-125"
                           style={{ backgroundColor: data.color }}
                        />
                        {data.name}
                     </span>
                     <span className="text-foreground font-mono">
                        {data.count.toLocaleString()}{' '}
                        <span className="text-xs text-muted-foreground font-normal">({data.percent}%)</span>
                     </span>
                  </div>
               ))
            )}
         </div>
      </div>
   );
}
