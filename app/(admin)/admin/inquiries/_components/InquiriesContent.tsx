'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Search, X, Paperclip, Trash2, Download } from 'lucide-react';
import { postList, postDetail, postDelete } from '@/lib/inquiries';
import { getDownload } from '@/lib/files';
import { postVulnerabilitiesDetail } from '@/lib/vulnerabilities';
import VulnerabilityDetail from '../../../../(user)/dashboard/inquiries/_components/VulnerabilityDetail';
import InquiryDetailPanel from './InquiryDetailPanel';

const statusBadge = (status: string) => {
   const styles: Record<string, string> = {
      접수: 'bg-blue-100 text-blue-700',
      '답변 완료': 'bg-green-100 text-green-700',
   };
   return styles[status] || 'bg-gray-100 text-gray-700';
};

interface InquiriesContentProps {
   pageSize?: number;
}

export default function InquiriesContent({ pageSize = 10 }: InquiriesContentProps) {
   const [allInquiries, setAllInquiries] = useState<any[]>([]);
   const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   const [statusFilter, setStatusFilter] = useState('전체');
   const todayStr = new Date().toISOString().split('T')[0];
   const [startDate, setStartDate] = useState('');
   const [endDate, setEndDate] = useState('');
   const [searchTitle, setSearchTitle] = useState('');

   const [finalQueryParams, setFinalQueryParams] = useState({
      status: '전체',
      title: '',
      startDate: '',
      endDate: '',
   });

   const [currentPage, setCurrentPage] = useState(1);
   const [totalCount, setTotalCount] = useState(0);
   const [totalPages, setTotalPages] = useState(1);
   const [vulnerData, setVulnerData] = useState<any | null>(null);

   const isFetching = useRef(false);

   const fetchListData = async () => {
      if (isFetching.current) return;
      isFetching.current = true;
      setIsLoading(true);

      try {
         const token = localStorage.getItem('token');

         const titleParam = finalQueryParams.title.trim() === '' ? undefined : finalQueryParams.title.trim();
         const statusParam = finalQueryParams.status === '전체' ? undefined : finalQueryParams.status;
         const startDateParam = finalQueryParams.startDate === '' ? undefined : finalQueryParams.startDate;
         const endDateParam = finalQueryParams.endDate === '' ? undefined : finalQueryParams.endDate;

         const requestPayload = {
            title: titleParam,
            status: statusParam,
            startDate: startDateParam,
            endDate: endDateParam,
            outputCount: Number(pageSize),
            page: Number(currentPage),
         };

         const result = await postList(token, requestPayload);

         if (result?.data?.content) {
            setAllInquiries(result.data.content);
            setTotalCount(result.data.totalCount || 0);
            setTotalPages(result.data.totalPages || 1);
         } else if (Array.isArray(result?.data)) {
            setAllInquiries(result.data);
            setTotalCount(result.data.length);
            setTotalPages(1);
         } else {
            setAllInquiries([]);
         }
      } catch (error: any) {
         console.error('리스트 조회 실패:', error);
         let errorRawString = error.message || String(error);

         try {
            // 2. 만약 문자열이 "Error: {" 으로 시작한다면 앞부분을 잘라냄
            if (errorRawString.startsWith('Error: ')) {
               errorRawString = errorRawString.replace('Error: ', '').trim();
            }

            // 3. 순수 JSON 부분만 파싱
            const errorObj = JSON.parse(errorRawString);

            // 4. 💡 객체 통째로 alert를 띄우면 [object Object]로 나오므로 .message를 출력!
            alert(errorObj.message || '리스트 조회 중 오류가 발생했습니다.');
         } catch (parseError) {
            // 만약 에러 메시지가 JSON 형식이 아닌 일반 문자열일 경우를 대비한 예외 처리(Fallback)
            alert(errorRawString || '리스트 조회 중 오류가 발생했습니다.');
         }
      } finally {
         setIsLoading(false);
         isFetching.current = false;
      }
   };

   useEffect(() => {
      fetchListData();
   }, [currentPage, finalQueryParams, pageSize]);

   const handleInquiryClick = async (inquiry: any) => {
      try {
         // 1. 새로운 데이터를 불러오기 전에 이전 취약점 상태를 완전히 초기화 🧼
         setVulnerData(null);

         const token = localStorage.getItem('token');
         const targetId = inquiry.inquirySeq;
         const result = await postDetail(token, targetId);

         if (result?.data) {
            setSelectedInquiry(result.data);

            // 2. scanId가 존재할 때만 취약점 데이터를 불러옴
            if (result.data?.scanId) {
               const vulnerData = await postVulnerabilitiesDetail(
                  token,
                  result.data.scanId,
                  result.data.vulnerabilityId,
               );
               console.log(vulnerData.data);
               setVulnerData(vulnerData.data);
            } else {
               // 3. 💡 scanId가 없는 일반 문의글이라면 확실하게 다시 null 처리!
               setVulnerData(null);
            }

            console.log(result.data);
         } else {
            setSelectedInquiry(result);
         }
      } catch (error) {
         alert('상세 데이터를 가져오는데 실패했습니다.');
      }
   };

   const handleDeleteClick = async () => {
      if (!selectedInquiry) return;

      if (!confirm('정말 이 문의 내역을 삭제하시겠습니까? 데이터는 복구할 수 없습니다.')) {
         return;
      }

      try {
         const token = localStorage.getItem('token');
         const targetId = selectedInquiry.inquirySeq;
         const response = await postDelete(token, targetId);

         if (response) {
            alert('문의가 정상적으로 삭제되었습니다.');
         } else {
            alert('문의가 정상적으로 처리되지 않았습니다.');
         }

         setSelectedInquiry(null);
         fetchListData();
      } catch (error) {
         alert('문의 삭제에 실패했습니다. 다시 시도해 주세요.');
      }
   };

   const handleFileDownload = async (fileSeq: number, fileName: string) => {
      try {
         const token = localStorage.getItem('token');
         const blob = await getDownload(token, fileSeq);
         const url = window.URL.createObjectURL(blob);
         const a = document.createElement('a');
         a.href = url;
         a.download = fileName;
         document.body.appendChild(a);
         a.click();
         a.remove();
         window.URL.revokeObjectURL(url);
      } catch (error) {
         alert('파일을 다운로드할 수 없습니다.');
      }
   };

   const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setFinalQueryParams({
         status: statusFilter,
         title: searchTitle.trim(),
         startDate: startDate,
         endDate: endDate,
      });
      setCurrentPage(1);
   };

   return (
      <div className="flex-1 flex gap-4 min-h-0 items-stretch w-full overflow-hidden">
         {/* 1. Inquiry List Container */}
         <div
            className={cn(
               'bg-card rounded-lg border border-border flex flex-col transition-all duration-300 min-w-0',
               selectedInquiry ? 'w-[58%] lg:w-[62%] flex-shrink-0' : 'flex-1',
            )}>
            {/* 🔍 검색 폼 - Wrap을 제거하고 그리드 배치로 미디어 쿼리 밸런싱 */}
            <form
               onSubmit={handleSearchSubmit}
               className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-4 border-b border-border w-full items-center">
               <div className="sm:col-span-2 md:col-span-1.5 flex items-center">
                  <h3 className="font-semibold text-sm whitespace-nowrap">문의 이력</h3>
               </div>

               <div className="sm:col-span-3 md:col-span-2">
                  <select
                     value={statusFilter}
                     onChange={e => setStatusFilter(e.target.value)}
                     className="w-full h-9 px-2 border border-input rounded-md text-xs bg-background cursor-pointer outline-none focus:ring-1 focus:ring-ring">
                     <option value="전체">전체 상태</option>
                     <option value="PNDNG">접수</option>
                     <option value="CMPLT">답변 완료</option>
                  </select>
               </div>

               <div className="sm:col-span-4 md:col-span-4 flex items-center gap-1">
                  <input
                     type="date"
                     value={startDate}
                     onChange={e => setStartDate(e.target.value)}
                     max={endDate || todayStr}
                     className="w-full h-9 px-1.5 border border-input rounded-md text-xs bg-background text-muted-foreground focus:text-foreground outline-none"
                  />
                  <span className="text-muted-foreground text-xs flex-shrink-0">~</span>
                  <input
                     type="date"
                     value={endDate}
                     onChange={e => setEndDate(e.target.value)}
                     min={startDate || undefined}
                     max={todayStr}
                     className="w-full h-9 px-1.5 border border-input rounded-md text-xs bg-background text-muted-foreground focus:text-foreground outline-none"
                  />
               </div>

               <div className="sm:col-span-2 md:col-span-3 relative">
                  <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                     type="text"
                     placeholder="제목 검색"
                     value={searchTitle}
                     onChange={e => setSearchTitle(e.target.value)}
                     className="w-full h-9 pl-8 pr-2 border border-input rounded-md text-xs bg-background outline-none focus:ring-1 focus:ring-ring"
                  />
               </div>

               <div className="sm:col-span-1 md:col-span-1">
                  <button
                     type="submit"
                     className="w-full h-9 bg-black dark:bg-white text-white dark:text-black rounded-md font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-1 shadow-sm">
                     <Search className="size-3.5" />
                     <span className="text-xs hidden md:inline">검색</span>
                  </button>
               </div>
            </form>

            {/* Table Panel */}
            <div className="overflow-auto flex-1">
               <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-muted/40 sticky top-0 z-10 border-b border-border">
                     <tr>
                        <th className="p-3 font-medium text-muted-foreground w-16 text-center">번호</th>
                        <th className="p-3 font-medium text-muted-foreground">제목</th>
                        <th className="p-3 font-medium text-muted-foreground w-20 text-center">상태</th>
                        <th className="p-3 font-medium text-muted-foreground w-28">등록 일시</th>
                        <th className="p-3 font-medium text-muted-foreground w-28">답변등록일</th>
                     </tr>
                  </thead>
                  <tbody>
                     {isLoading ? (
                        <tr>
                           <td colSpan={5} className="text-center py-10 text-muted-foreground">
                              데이터를 불러오는 중입니다...
                           </td>
                        </tr>
                     ) : allInquiries.length === 0 ? (
                        <tr>
                           <td colSpan={5} className="text-center py-10 text-muted-foreground">
                              조회된 문의 내역이 없습니다.
                           </td>
                        </tr>
                     ) : (
                        allInquiries.map((inquiry, index) => (
                           <tr
                              key={inquiry.inquirySeq}
                              className={cn(
                                 'border-b border-border/60 cursor-pointer transition-colors',
                                 selectedInquiry?.inquirySeq === inquiry.inquirySeq
                                    ? 'bg-muted/80 font-medium'
                                    : 'hover:bg-muted/30',
                              )}
                              onClick={() => handleInquiryClick(inquiry)}>
                              <td className="p-3 text-muted-foreground text-center">
                                 {(currentPage - 1) * pageSize + index + 1}
                              </td>
                              <td className="p-3 max-w-[160px] truncate font-medium text-foreground">
                                 {inquiry.title}
                              </td>
                              <td className="p-3 text-center">
                                 <span
                                    className={cn(
                                       'px-1.5 py-0.5 rounded text-[11px] font-medium inline-block min-w-[55px]',
                                       statusBadge(inquiry.answeredAt ? '답변 완료' : '접수'),
                                    )}>
                                    {inquiry.answeredAt ? '답변 완료' : '접수'}
                                 </span>
                              </td>
                              <td className="p-3 text-muted-foreground">
                                 {inquiry.createdAt ? inquiry.createdAt.replace('T', ' ').substring(0, 16) : '-'}
                              </td>
                              <td className="p-3 text-muted-foreground">
                                 {inquiry.answeredAt ? inquiry.answeredAt.replace('T', ' ').substring(0, 16) : '-'}
                              </td>
                           </tr>
                        ))
                     )}
                  </tbody>
               </table>
            </div>

            {/* Pagination Panel */}
            <div className="flex items-center justify-between p-3 border-t border-border mt-auto bg-card">
               <span className="text-[11px] text-muted-foreground">
                  {currentPage} / {totalPages} 페이지 (총 {totalCount}건)
               </span>
               <div className="flex items-center gap-1">
                  <button
                     type="button"
                     disabled={currentPage === 1}
                     onClick={() => setCurrentPage(1)}
                     className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors">
                     &lt;&lt;
                  </button>
                  <button
                     type="button"
                     disabled={currentPage === 1}
                     onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                     className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors">
                     이전
                  </button>
                  <button
                     type="button"
                     className="px-2.5 py-0.5 border border-transparent rounded text-[11px] bg-black dark:bg-white text-white dark:text-black font-semibold cursor-default">
                     {currentPage}
                  </button>
                  <button
                     type="button"
                     disabled={currentPage === totalPages}
                     onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                     className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors">
                     다음
                  </button>
                  <button
                     type="button"
                     disabled={currentPage === totalPages}
                     onClick={() => setCurrentPage(totalPages)}
                     className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors">
                     &gt;&gt;
                  </button>
               </div>
            </div>
         </div>
         {selectedInquiry && (
            <InquiryDetailPanel
               selectedInquiry={selectedInquiry}
               vulnerData={vulnerData} // 💡 취약점 데이터가 있을 때만 패널 내부에서 쏙 보여줍니다.
               onClose={() => setSelectedInquiry(null)}
               onDelete={handleDeleteClick}
               onDownload={handleFileDownload}
            />
         )}

         {/* 2. Inquiry Detail Right Panel - 유연한 비율(w-[42%] / flex-1)로 수정 */}
      </div>
   );
}
