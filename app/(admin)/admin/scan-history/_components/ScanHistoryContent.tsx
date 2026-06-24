'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import { postScanList } from '@/lib/scans';
import { useRouter } from 'next/navigation';

// 위험도 배지 스타일 함수
const severityBadge = (severity: string | null) => {
   if (!severity) return 'bg-gray-100 text-gray-700';
   const upper = severity.toUpperCase();
   if (upper.includes('HIGH') || upper.includes('CRITICAL') || upper.includes('높음')) {
      return 'bg-red-100 text-red-700';
   }
   if (upper.includes('MEDIUM') || upper.includes('MODERATE') || upper.includes('중간')) {
      return 'bg-orange-100 text-orange-700';
   }
   return 'bg-blue-100 text-blue-700';
};

// 소요 시간 포맷 변환 (ms -> 초)
const formatDuration = (ms: number | null) => {
   if (ms === null || ms === undefined) return '-';
   if (ms < 1000) return `${ms}ms`;
   return `${(ms / 1000).toFixed(2)}초`;
};

// 시작 일시 포맷 변환
const formatDate = (dateStr: string | null) => {
   if (!dateStr) return '-';
   return dateStr.replace('T', ' ').substring(0, 16);
};

interface ScanHistoryContentProps {
   pageSize?: number; // 부모(대시보드=5, 페이지=10)가 넘겨주는 사이즈
}

export default function ScanHistoryContent({ pageSize = 10 }: ScanHistoryContentProps) {
   const [scanHistory, setScanHistory] = useState<any[]>([]);
   const [isLoading, setIsLoading] = useState(true);

   // 1️⃣ 실시간 입력 바인딩용 상태
   const [userId, setUserId] = useState('');
   const [startDate, setStartDate] = useState('');
   const [endDate, setEndDate] = useState('');
   const todayStr = new Date().toISOString().split('T')[0];

   // 2️⃣ 검색 버튼이나 엔터를 쳤을 때 고정되는 최종 쿼리 파라미터 스냅샷 상태
   const [finalQueryParams, setFinalQueryParams] = useState({
      userId: '',
      startDate: '',
      endDate: '',
   });

   // 페이징 상태 관리
   const [currentPage, setCurrentPage] = useState(1);
   const [totalCount, setTotalCount] = useState(0);
   const [totalPages, setTotalPages] = useState(1);

   // 중복 호출 방지 플래그
   const isFetching = useRef(false);
   const router = useRouter();

   // 리스트 데이터 Fetching
   const fetchListData = async () => {
      if (isFetching.current) return;

      isFetching.current = true;
      setIsLoading(true);

      try {
         const token = localStorage.getItem('token');

         const startDateParam = finalQueryParams.startDate === '' ? undefined : finalQueryParams.startDate;
         const endDateParam = finalQueryParams.endDate === '' ? undefined : finalQueryParams.endDate;
         const userIdParam = finalQueryParams.userId === '' ? undefined : finalQueryParams.userId;

         // 🛠️ [버그 수정 1] 백엔드 파라미터 스펙에 맞춰 scanId(또는 search)를 확실히 바인딩합니다.
         const requestPayload = {
            userId: userIdParam, // 💡 만약 백엔드 key명이 'search'나 'keyword'라면 그에 맞게 수정하세요.
            startDate: startDateParam,
            endDate: endDateParam,
            outputCount: Number(pageSize),
            page: Number(currentPage),
         };

         console.log('스캔 리스트 요청 파라미터:', requestPayload);
         const result = await postScanList(token, requestPayload);

         if (result?.success && result?.data) {
            setScanHistory(result.data.content || []);
            setTotalCount(result.data.totalCount || 0);
            setTotalPages(result.data.totalPages || 1);
         } else {
            setScanHistory([]);
            setTotalCount(0);
            setTotalPages(1);
         }
      } catch (error: any) {
         console.error('스캔 리스트 로드 중 에러:', error);
      } finally {
         setIsLoading(false);
         isFetching.current = false;
      }
   };

   // 🛠️ [버그 수정 2] 의존성 배열에 finalQueryParams를 추가하여 검색 조건 확정 시 패칭 트리거
   useEffect(() => {
      fetchListData();
   }, [currentPage, pageSize, finalQueryParams]);

   // 🛠️ [버그 수정 3] 검색 Form 제출 핸들러 (새로고침 방지 및 스냅샷 저장)
   const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault(); // 브라우저 새로고침 컷!

      setFinalQueryParams({
         userId: userId,
         startDate: startDate,
         endDate: endDate,
      });

      setCurrentPage(1); // 검색 조건이 바뀌면 첫 페이지로 스위칭
   };

   const emptyRowsCount = Math.max(0, pageSize - scanHistory.length);
   const totalColumns = 9;

   return (
      <div className="bg-card rounded-lg border border-border">
         {/* Filters */}
         <div className="p-4 border-b border-border">
            {/* 💡 form에 직접 onSubmit 바인딩 및 핸들러 연결 */}
            <form onSubmit={handleSearchSubmit} className="flex items-center justify-between">
               <div className="flex items-center gap-4 w-full">
                  <h3 className="font-semibold flex-shrink-0">스캔 이력</h3>

                  <div className="flex items-center gap-2 flex-wrap flex-1">
                     {/* 날짜 선택 범위 */}
                     <div className="flex items-center gap-1 flex-shrink-0">
                        <input
                           type="date"
                           value={startDate}
                           onChange={e => setStartDate(e.target.value)}
                           max={endDate || todayStr}
                           className="px-2 py-1.5 border border-input rounded-md text-sm bg-background cursor-pointer text-muted-foreground focus:text-foreground"
                        />
                        <span className="text-muted-foreground text-sm">~</span>
                        <input
                           type="date"
                           value={endDate}
                           onChange={e => setEndDate(e.target.value)}
                           min={startDate || undefined}
                           max={todayStr}
                           className="px-2 py-1.5 border border-input rounded-md text-sm bg-background cursor-pointer text-muted-foreground focus:text-foreground"
                        />
                     </div>

                     {/* 검색어 입력창 */}
                     <div className="flex items-center border border-input rounded-md bg-background pl-3 focus-within:ring-1 focus-within:ring-ring w-64 overflow-hidden">
                        <input
                           type="text"
                           placeholder="user ID 검색"
                           value={userId}
                           onChange={e => setUserId(e.target.value)}
                           className="bg-transparent py-1.5 text-sm outline-none w-full border-none pr-2"
                        />
                     </div>

                     {/* 검색 버튼 (type="submit" 이므로 클릭 시 자동으로 form의 onSubmit이 실행됨) */}
                     <button
                        type="submit"
                        className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors flex items-center justify-center flex-shrink-0 gap-1"
                        title="검색">
                        <Search className="size-4" />
                        <span className="text-xs font-semibold">검색</span>
                     </button>
                  </div>
               </div>
            </form>
         </div>

         {/* Table */}
         <div className="overflow-x-auto">
            <table className="w-full text-sm">
               <thead className="bg-muted/50">
                  <tr>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground w-12">No</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">스캔 ID</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">적용 정책</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">최대 위험도</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">스캔 파일 수</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">발견 취약점</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">SBOM ID</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">스캔 시작 일시</th>
                     <th className="px-4 py-3 text-left font-medium text-muted-foreground">소요 시간</th>
                  </tr>
               </thead>
               <tbody>
                  {isLoading ? (
                     <tr>
                        <td colSpan={totalColumns} className="text-center py-12 text-muted-foreground">
                           데이터를 받아오는 중입니다...
                        </td>
                     </tr>
                  ) : scanHistory.length === 0 ? (
                     <tr>
                        <td colSpan={totalColumns} className="text-center py-12 text-muted-foreground">
                           조회된 스캔 이력이 없습니다.
                        </td>
                     </tr>
                  ) : (
                     scanHistory.map((scan, index) => (
                        <tr
                           key={scan.scanId}
                           onClick={() => router.push(`/admin/scan-history/${scan.scanId}`)}
                           className="border-t border-border hover:bg-muted/30 cursor-pointer h-[45px]">
                           <td className="px-4 py-3 text-muted-foreground">
                              {(currentPage - 1) * pageSize + index + 1}
                           </td>
                           <td className="px-4 py-3">
                              <Link
                                 href={`/scan-history/${scan.scanId}`}
                                 className="text-primary hover:underline font-mono font-medium"
                                 onClick={e => e.stopPropagation()}>
                                 {scan.scanId}
                              </Link>
                           </td>
                           <td className="px-4 py-3 font-medium">{scan.policy || '-'}</td>
                           <td className="px-4 py-3">
                              <span
                                 className={`px-2 py-0.5 rounded text-xs font-medium ${severityBadge(scan.maxSeverity)}`}>
                                 {scan.maxSeverity || 'SAFE'}
                              </span>
                           </td>
                           <td className="px-4 py-3 text-muted-foreground">{scan.filesScanned?.toLocaleString()}</td>
                           <td className="px-4 py-3 text-muted-foreground">{scan.issues?.toLocaleString()}</td>
                           <td
                              className="px-4 py-3 font-mono text-xs text-muted-foreground"
                              onClick={e => e.stopPropagation()}>
                              {scan.sbomId ? (
                                 <Link
                                    href={`/admin/sboms/${scan.sbomId}`}
                                    className="inline-flex items-center gap-0.5 px-2.5 py-1.5 bg-secondary text-secondary-foreground rounded-md text-xs font-medium hover:bg-muted transition-all group">
                                    <span>바로가기</span>
                                    <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                 </Link>
                              ) : (
                                 '-'
                              )}
                           </td>
                           <td className="px-4 py-3 text-muted-foreground">{formatDate(scan.startedAt)}</td>
                           <td className="px-4 py-3 font-medium text-muted-foreground">
                              {formatDuration(scan.durationMs)}
                           </td>
                        </tr>
                     ))
                  )}

                  {!isLoading &&
                     emptyRowsCount > 0 &&
                     Array.from({ length: emptyRowsCount }).map((_, idx) => (
                        <tr key={`empty-${idx}`} className="border-t border-border/40 h-[45px]">
                           <td colSpan={totalColumns} className="px-4 py-2">
                              &nbsp;
                           </td>
                        </tr>
                     ))}
               </tbody>
            </table>
         </div>

         {/* Pagination */}
         <div className="flex items-center justify-between p-4 border-t border-border">
            <span className="text-xs text-muted-foreground">
               페이지 {currentPage} / {totalPages} (전체 {totalCount}건)
            </span>
            <div className="flex items-center gap-1">
               <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-30 hover:bg-muted transition-colors">
                  &lt;&lt;
               </button>
               <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-30 hover:bg-muted transition-colors">
                  이전
               </button>

               <button className="px-3 py-0.5 border rounded text-xs min-w-[24px] bg-primary text-primary-foreground font-semibold cursor-default">
                  {currentPage}
               </button>

               <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-30 hover:bg-muted transition-colors">
                  다음
               </button>
               <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-30 hover:bg-muted transition-colors">
                  &gt;&gt;
               </button>
            </div>
         </div>
      </div>
   );
}
