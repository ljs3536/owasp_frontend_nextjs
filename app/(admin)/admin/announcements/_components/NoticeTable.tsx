import { NoticeItem } from '@/lib/notices';
import { cn } from '@/lib/utils';

interface NoticeTableProps {
   isLoading: boolean;
   filteredNotices: NoticeItem[];
   selectedAnnouncement: NoticeItem | null;
   handleSelectNotice: (notice: NoticeItem) => void;
   emptyRowsCount: number;
   currentPage: number;
}

export default function NoticeTable({
   isLoading,
   filteredNotices,
   selectedAnnouncement,
   handleSelectNotice,
   emptyRowsCount,
   currentPage,
}: NoticeTableProps) {
   return (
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
               ) : filteredNotices.length === 0 ? (
                  <tr>
                     <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        등록된 데이터가 없습니다.
                     </td>
                  </tr>
               ) : (
                  <>
                     {filteredNotices.map(announcement => (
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
                           <td className="px-4 py-2 text-muted-foreground truncate">{announcement.authorId}</td>
                           <td className="px-4 py-2 text-muted-foreground truncate">
                              {announcement.createdAt ? announcement.createdAt.split('T')[0] : '-'}
                           </td>
                        </tr>
                     ))}

                     {emptyRowsCount > 0 &&
                        Array.from({ length: emptyRowsCount }).map((_, idx) => (
                           <tr
                              key={`empty-${currentPage}-${idx}`}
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
   );
}
