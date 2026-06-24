'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { postList, NoticeItem } from '@/lib/notices';

export default function DashboardNoticeBoard() {
   const [notices, setNotices] = useState<NoticeItem[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const router = useRouter();

   const pageSize = 5; // 대시보드는 딱 5개 고정
   const emptyRowsCount = Math.max(0, pageSize - notices.length);

   useEffect(() => {
      const fetchDashboardNotices = async () => {
         setIsLoading(true);
         try {
            const token = localStorage.getItem('token');
            const requestPayload = {
               outputCount: pageSize,
               page: 1, // 최신 1페이지 데이터만 요청
            };

            const result = await postList(token, requestPayload);

            if (result?.data) {
               setNotices(result.data.list || result.data.content || []);
            } else if (Array.isArray(result)) {
               setNotices(result);
            }
         } catch (error) {
            console.error('대시보드 공지사항 로드 실패:', error);
         } finally {
            setIsLoading(false);
         }
      };

      fetchDashboardNotices();
   }, []);

   // 💡 리스트 클릭 시, 기존 공지사항 전체 페이지의 상세 주소로 라우팅 이동
   const handleRowClick = (noticeSeq: number) => {
      // 프로젝트 스펙상의 전체 공지사항 주소 규칙에 맞게 수정하세요. (예: /reports?seq=123 또는 /reports/123)
      router.push(`/dashboard/notices?seq=${noticeSeq}`);
   };

   return (
      <>
         {/* 🔗 타이틀 및 더보기 영역: Flex 레이아웃으로 양 끝 배치 */}
         <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
               {/* 데코 포인트용 작은 바 (선택 사항, 대시보드 느낌 극대화) */}
               <div className="w-1 h-4 bg-primary rounded-full" />
               <h3 className="text-base font-bold tracking-tight text-foreground">공지사항</h3>
            </div>

            {/* 💡 더보기 버튼: 클릭 시 /reports 페이지로 이동 */}
            <button
               onClick={() => router.push('/dashboard/notices')}
               className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-0.5 group"
               title="공지사항 전체보기">
               더보기
               {/* group-hover를 주어 마우스를 올리면 화살표가 살짝 오른쪽으로 움직이는 디테일 */}
               <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 font-sans">
                  &gt;&gt;&gt;
               </span>
            </button>
         </div>

         {/* 📊 데이터 테이블 보드 래퍼 */}
         <div className="bg-card rounded-xl border border-border/80 shadow-sm flex flex-col h-fit w-full overflow-hidden transition-all duration-200 hover:shadow-md/50">
            <table className="w-full text-sm table-fixed">
               <thead className="bg-muted/40 border-b border-border/60">
                  <tr>
                     <th className="px-5 py-3 text-left font-semibold text-muted-foreground w-[65%]">제목</th>
                     <th className="px-5 py-3 text-right font-semibold text-muted-foreground w-[35%]">등록일</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-border/40">
                  {isLoading ? (
                     <tr>
                        <td
                           colSpan={2}
                           className="px-4 py-12 text-center text-muted-foreground text-xs bg-background/50 animate-pulse">
                           데이터를 불러오는 중입니다...
                        </td>
                     </tr>
                  ) : notices.length === 0 ? (
                     <tr>
                        <td
                           colSpan={2}
                           className="px-4 py-12 text-center text-muted-foreground text-xs bg-background/50">
                           최근 등록된 공지사항이 없습니다.
                        </td>
                     </tr>
                  ) : (
                     <>
                        {notices.map(notice => (
                           <tr
                              key={notice.noticeSeq}
                              className="hover:bg-muted/40 cursor-pointer transition-colors h-[45px] group/row"
                              onClick={() => handleRowClick(notice.noticeSeq)}>
                              {/* 제목: 가독성을 위해 패딩을 넓히고 hover 시 글자색 피드백 적용 */}
                              <td className="px-5 py-2 truncate font-medium text-foreground/90 group-hover/row:text-primary transition-colors">
                                 {notice.title}
                              </td>
                              {/* 등록일 */}
                              <td className="px-5 py-2 text-right text-xs text-muted-foreground font-mono">
                                 {notice.createdAt ? notice.createdAt.split('T')[0] : '-'}
                              </td>
                           </tr>
                        ))}

                        {/* 5줄 고정 배치를 위한 빈 행 메우기 패널 */}
                        {emptyRowsCount > 0 &&
                           Array.from({ length: emptyRowsCount }).map((_, idx) => (
                              <tr key={`empty-dash-${idx}`} className="h-[45px] select-none pointer-events-none">
                                 <td className="px-5 py-2">&nbsp;</td>
                                 <td className="px-5 py-2">&nbsp;</td>
                              </tr>
                           ))}
                     </>
                  )}
               </tbody>
            </table>
         </div>
      </>
   );
}
