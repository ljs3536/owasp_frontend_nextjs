'use client';

import { useEffect, useState } from 'react';
import { postList, postDetail, NoticeItem } from '@/lib/notices';
import { getDownload } from '@/lib/files';
import { cn } from '@/lib/utils';
import { Search, Plus } from 'lucide-react';
import NoticeTable from './_components/NoticeTable';
import NoticeDetail from './_components/NoticeDetail';
import NoticeForm from './_components/NoticeForm';

export default function ReportsPage() {
   // 📦 백엔드에서 받아온 '현재 페이지의 10개 데이터'가 담깁니다.
   const [allNotices, setAllNotices] = useState<NoticeItem[]>([]);

   // ⚙️ UI 제어 상태
   const [isLoading, setIsLoading] = useState(true);
   const [isDetailLoading, setIsDetailLoading] = useState(false);
   const [selectedAnnouncement, setSelectedAnnouncement] = useState<NoticeItem | null>(null);

   // 🔍 검색 키워드 상태
   const [searchTitle, setSearchTitle] = useState(''); // 1️⃣ Input 창의 실시간 타이핑 값
   const [finalSearchTitle, setFinalSearchTitle] = useState(''); // 2️⃣ 엔터/버튼 클릭 시 확정되는 검색어

   const [isCreateOpen, setIsCreateOpen] = useState(false);

   // 🎯 [수정] 이중 필터링 제거: 백엔드가 이미 필터링해서 준 데이터를 그대로 사용합니다.

   // 하단 페이지네이션 계산
   const [currentPage, setCurrentPage] = useState(1);
   const [totalCount, setTotalCount] = useState(0);
   const [totalPages, setTotalPages] = useState(1);
   const pageSize = 10;

   // 줄맞춤용 빈 행 개수 계산
   const emptyRowsCount = Math.max(0, pageSize - allNotices.length);

   // =================================================================

   // 🔄 데이터 로드 함수
   const fetchListData = async () => {
      setIsLoading(true);
      try {
         const token = localStorage.getItem('token');
         // 공백만 있거나 빈 문자열이면 undefined 처리하여 전체 데이터를 가져오게 합니다.
         const titleParam = finalSearchTitle.trim() === '' ? undefined : finalSearchTitle.trim();

         const requestPayload = {
            title: titleParam,
            outputCount: Number(pageSize),
            page: Number(currentPage), // 백엔드 스펙이 0부터 시작이면 currentPage - 1 로 수정하세요.
         };

         const result = await postList(token, requestPayload);
         console.log('요청 검색어:', titleParam, '요청 페이지:', currentPage, '결과:', result?.data);

         if (result?.data) {
            setAllNotices(result.data.list || result.data.content || []);
            setTotalCount(result.data.totalCount || 0);
            setTotalPages(result.data.totalPages || 1);
         } else if (Array.isArray(result)) {
            setAllNotices(result);
         } else {
            setAllNotices([]);
         }
      } catch (error) {
         console.error('리스트 조회 실패:', error);
         setAllNotices([]);
      } finally {
         setIsLoading(false);
      }
   };

   // 🎯 [치명적 버그 수정] 이제 페이지가 바뀔 때뿐만 아니라, 확정 검색어가 바뀔 때도 백엔드에 요청을 날립니다.
   useEffect(() => {
      fetchListData();
   }, [currentPage, finalSearchTitle]);

   // 🔍 돋보기 버튼 클릭 또는 엔터 입력 시 작동하는 함수
   const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();

      // 🎯 빈칸이면 자동으로 빈 문자열('')이 세팅되면서 useEffect가 전체 데이터를 다시 불러옵니다.
      setFinalSearchTitle(searchTitle.trim());
      setCurrentPage(1); // 검색 시 항상 1페이지부터 보여주기
   };

   // 단일 공지사항 상세 조회
   const handleSelectNotice = async (announcement: NoticeItem) => {
      setIsDetailLoading(true);
      setSelectedAnnouncement(announcement);

      try {
         const token = localStorage.getItem('token');
         const result = await postDetail(token, announcement.noticeSeq);
         const actualData = result?.data ? result.data : result;

         setSelectedAnnouncement(prev => {
            if (!prev) return null;
            return { ...prev, ...actualData };
         });
      } catch (error: any) {
         console.error('상세 조회 실패:', error);
         alert(error.message || '상세 본문을 가져오는 데 실패했습니다.');
      } finally {
         setIsDetailLoading(false);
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
      } catch (error: any) {
         console.error('다운로드 중 오류 발생:', error);
         alert(error.message || '파일 다운로드에 실패했습니다.');
      }
   };

   const handleRefreshDetail = async (action?: 'delete' | 'update') => {
      if (action === 'delete') {
         setSelectedAnnouncement(null);
         fetchListData();
         return;
      }

      if (selectedAnnouncement) {
         await handleSelectNotice(selectedAnnouncement);
      }

      fetchListData();
   };

   return (
      <div className="flex flex-col gap-6 h-full">
         {/* Page Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold">공지사항 관리</h1>
               <p className="text-muted-foreground text-sm">관리자 / 공지사항</p>
            </div>
            <button
               onClick={() => setIsCreateOpen(true)}
               className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
               <Plus className="size-4" />새 공지사항
            </button>
         </div>

         {/* Main Content */}
         <div className="w-full flex gap-4 items-stretch content-start">
            {/* List 패널 */}
            <div
               className={cn(
                  'bg-card rounded-lg border border-border flex flex-col transition-all duration-300 h-fit',
                  selectedAnnouncement ? 'w-[400px]' : 'flex-1',
               )}>
               {/* 🔍 Search Form 영역 */}
               <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-2 p-4 border-b border-border flex-shrink-0">
                  <div className="relative flex-1">
                     <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                     <input
                        type="text"
                        placeholder="검색어 입력 후 Enter 또는 버튼 클릭"
                        value={searchTitle}
                        onChange={e => setSearchTitle(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 border border-input rounded-md text-sm bg-background focus:outline-none"
                     />
                  </div>
                  <button
                     type="submit"
                     className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors flex items-center justify-center flex-shrink-0"
                     title="검색">
                     <Search className="size-4" />
                  </button>
               </form>

               {/* Table */}
               <NoticeTable
                  isLoading={isLoading}
                  filteredNotices={allNotices}
                  selectedAnnouncement={selectedAnnouncement}
                  handleSelectNotice={handleSelectNotice}
                  emptyRowsCount={emptyRowsCount}
                  currentPage={currentPage}
               />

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

            {/* 오른쪽 Detail 패널 */}
            <NoticeDetail
               notice={selectedAnnouncement}
               isDetailLoading={isDetailLoading}
               onClose={() => setSelectedAnnouncement(null)}
               onRefreshList={handleRefreshDetail}
               handleFileDownload={handleFileDownload}
            />

            {/* 새 공지사항 등록 모달 */}
            <NoticeForm
               isOpen={isCreateOpen}
               onClose={() => setIsCreateOpen(false)}
               onSuccess={() => {
                  setCurrentPage(1);
                  fetchListData();
               }}
            />
         </div>
      </div>
   );
}
