'use client';

import { useEffect, useState } from 'react';
import { postList, postDetail, NoticeItem } from '@/lib/notices';
import { getDownload } from '@/lib/files';
import { cn } from '@/lib/utils';
import { Search, X, Paperclip } from 'lucide-react';

export default function ReportsPage() {
   // 📦 [순수 원본 데이터 저장소] DB에 있는 전체 공지사항이 유실 없이 통째로 담깁니다.
   const [allNotices, setAllNotices] = useState<NoticeItem[]>([]);

   // ⚙️ UI 제어 상태
   const [isLoading, setIsLoading] = useState(true);
   const [isDetailLoading, setIsDetailLoading] = useState(false); // 상세 로딩 상태
   const [searchTitle, setSearchTitle] = useState(''); // 1️⃣ Input 창의 실시간 타이핑 값
   const [finalSearchTitle, setFinalSearchTitle] = useState('');
   const [selectedAnnouncement, setSelectedAnnouncement] = useState<NoticeItem | null>(null);

   // =================================================================
   // 🔥 [가장 중요] 서버 호출 없이 브라우저 메모리에서 실시간 가공하는 파이프라인
   // =================================================================

   // 1. [검색 필터링] 원본 데이터(allNotices) 전체를 대상으로 실시간 검색어를 거릅니다.
   const filteredAnnouncements = allNotices.filter(announcement => {
      if (!finalSearchTitle.trim()) return true;
      return announcement.title?.toLowerCase().includes(finalSearchTitle.toLowerCase());
   });
   const [currentPage, setCurrentPage] = useState(1);
   const [totalCount, setTotalCount] = useState(0);
   const [totalPages, setTotalPages] = useState(1);
   const pageSize = 10;

   // 줄맞춤용 빈 행 개수 계산
   const emptyRowsCount = Math.max(0, pageSize - allNotices.length);

   // =================================================================

   // 🔄 최초 데이터 로드 로직: 컴포넌트 마운트 시 큰 사이즈(99999)로 딱 한 번 전체 목록을 가져옵니다.
   const fetchListData = async () => {
      setIsLoading(true);
      try {
         const token = localStorage.getItem('token');
         const titleParam = finalSearchTitle.trim() === '' ? undefined : finalSearchTitle.trim();

         const requestPayload = {
            title: titleParam,
            outputCount: Number(pageSize),
            page: Number(currentPage), // 백엔드 스펙이 0부터 시작이면 currentPage - 1 로 수정하세요.
         };

         const result = await postList(token, requestPayload);
         console.log('목록 API 응답(통째로 긁어온 원본):', result);

         if (result?.data) {
            setAllNotices(result.data.list || result.data.content || []);
            setTotalCount(result.data.totalCount || 0);
            setTotalPages(result.data.totalPages || 1);
         } else if (Array.isArray(result)) {
            setAllNotices(result);
         } else {
            setAllNotices([]);
         }
      } catch (error: any) {
         console.error(error);
         let errorRawString = error.message || String(error);

         try {
            // 2. 만약 문자열이 "Error: {" 으로 시작한다면 앞부분을 잘라냄
            if (errorRawString.startsWith('Error: ')) {
               errorRawString = errorRawString.replace('Error: ', '').trim();
            }

            // 3. 순수 JSON 부분만 파싱
            const errorObj = JSON.parse(errorRawString);

            // 4. 💡 객체 통째로 alert를 띄우면 [object Object]로 나오므로 .message를 출력!
            alert(errorObj.message || '공지사항 리스트 조회 중 오류가 발생했습니다.');
         } catch (parseError) {
            // 만약 에러 메시지가 JSON 형식이 아닌 일반 문자열일 경우를 대비한 예외 처리(Fallback)
            alert(errorRawString || '공지사항 리스트 조회 중 오류가 발생했습니다.');
         }
         setAllNotices([]);
      } finally {
         setIsLoading(false);
      }
   };

   useEffect(() => {
      fetchListData();
   }, [currentPage, finalSearchTitle]);

   const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setFinalSearchTitle(searchTitle.trim());
      setCurrentPage(1);
   };

   // 리스트 클릭 시 상세 정보를 백엔드에서 추가로 가져오는 함수
   const handleSelectNotice = async (announcement: NoticeItem) => {
      setIsDetailLoading(true);
      setSelectedAnnouncement(announcement);

      try {
         const token = localStorage.getItem('token');
         const detailData = await postDetail(token, announcement.noticeSeq);
         const actualData = detailData?.data ? detailData.data : detailData;

         setSelectedAnnouncement(prev => (prev ? { ...prev, ...actualData } : null));
      } catch (error: any) {
         console.error(error);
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

   return (
      <div className="flex flex-col gap-6 h-full">
         {/* Page Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold">공지사항</h1>
               <p className="text-muted-foreground text-sm">홈 / 공지사항</p>
            </div>
         </div>

         {/* Main Content */}
         <div className="w-full flex gap-4 items-stretch content-start">
            {/* List */}
            <div
               className={cn(
                  'bg-card rounded-lg border border-border flex flex-col transition-all duration-300 h-fit',
                  selectedAnnouncement ? 'w-[400px]' : 'flex-1',
               )}>
               {/* Search */}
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
               <div className="overflow-hidden">
                  <table className="w-full text-sm table-fixed">
                     <thead className="bg-muted/50">
                        <tr>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground w-[55%]">제목</th>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground w-[20%]">작성자</th>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground w-[25%]">등록일</th>
                        </tr>
                     </thead>
                     <tbody>
                        {isLoading ? (
                           <tr>
                              <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                                 데이터 로딩 중...
                              </td>
                           </tr>
                        ) : (
                           <>
                              {/* 💡 필터링된 결과에서 현재 페이지 분량만 가공한 pagedNotices를 map으로 맵핑합니다. */}
                              {filteredAnnouncements.map(announcement => (
                                 <tr
                                    key={announcement.noticeSeq}
                                    className={cn(
                                       'border-t border-border cursor-pointer transition-colors h-[45px]',
                                       selectedAnnouncement?.noticeSeq === announcement.noticeSeq
                                          ? 'bg-primary/10'
                                          : 'hover:bg-muted/30',
                                    )}
                                    onClick={() => handleSelectNotice(announcement)}>
                                    <td className="px-4 py-2 truncate font-medium">{announcement.title}</td>
                                    <td className="px-4 py-2 text-muted-foreground truncate">
                                       {announcement.authorId}
                                    </td>
                                    <td className="px-4 py-2 text-muted-foreground truncate">
                                       {announcement.createdAt ? announcement.createdAt.split('T')[0] : '-'}
                                    </td>
                                 </tr>
                              ))}

                              {/* 테이블 10줄 고정 더미 */}
                              {emptyRowsCount > 0 &&
                                 Array.from({ length: emptyRowsCount }).map((_, idx) => (
                                    <tr
                                       key={`empty-${idx}`}
                                       className="border-t border-border/40 h-[45px] select-none pointer-events-none">
                                       <td className="px-4 py-2">&nbsp;</td>
                                       <td className="px-4 py-2">&nbsp;</td>
                                       <td className="px-4 py-2">&nbsp;</td>
                                    </tr>
                                 ))}
                           </>
                        )}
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

            {/* 오른쪽 Detail 패널 */}
            {selectedAnnouncement && (
               <div className="flex-1 bg-card rounded-lg border border-border flex flex-col min-h-0 overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
                     <h2 className="text-lg font-semibold">공지사항 상세</h2>
                     <button onClick={() => setSelectedAnnouncement(null)} className="p-2 hover:bg-muted rounded-md">
                        <X className="size-5" />
                     </button>
                  </div>

                  {/* Content 영역 */}
                  <div className="h-0 flex-1 overflow-y-auto p-6 bg-background/30 flex flex-col">
                     <div className="flex flex-col flex-1">
                        <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-muted/40 rounded-lg text-sm flex-shrink-0">
                           <div>
                              <p className="text-xs text-muted-foreground">작성자</p>
                              <p className="font-medium">{selectedAnnouncement.authorId}</p>
                           </div>
                           <div>
                              <p className="text-xs text-muted-foreground">등록일시</p>
                              <p className="font-medium">{selectedAnnouncement.createdAt?.split('T')[0]}</p>
                           </div>
                        </div>
                        <h3 className="text-base font-bold mb-3 border-b pb-2">{selectedAnnouncement.title}</h3>

                        {/* 본문 뷰어 */}
                        <div className="flex-1 p-4 mb-4 bg-muted/10 border rounded-lg overflow-y-auto">
                           {isDetailLoading ? (
                              <p className="text-sm text-muted-foreground animate-pulse text-center">로딩 중...</p>
                           ) : (
                              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                                 {selectedAnnouncement.content || '본문 내용이 없습니다.'}
                              </p>
                           )}
                        </div>
                     </div>
                     {/* 다운로드 목록 */}
                     <div className="p-4 bg-muted/5 border rounded-lg flex flex-col gap-1.5 flex-shrink-0">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">첨부파일 목록</p>
                        <div className="flex flex-col gap-1.5">
                           {selectedAnnouncement.attachments && selectedAnnouncement.attachments.length > 0 ? (
                              selectedAnnouncement.attachments.map((file, index) => (
                                 <div key={index} className="flex items-center gap-2">
                                    <Paperclip className="size-3.5 text-muted-foreground flex-shrink-0" />
                                    <span
                                       role="button"
                                       tabIndex={0}
                                       onClick={() => handleFileDownload(file.filesSeq, file.fileName)}
                                       onKeyDown={e => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                             handleFileDownload(file.filesSeq, file.fileName);
                                          }
                                       }}
                                       className="hover:underline cursor-pointer font-medium text-foreground hover:text-primary transition-colors text-sm truncate max-w-[300px]">
                                       {file.fileName}
                                    </span>
                                 </div>
                              ))
                           ) : (
                              <span className="text-xs text-muted-foreground">첨부파일이 없습니다.</span>
                           )}
                        </div>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
}
