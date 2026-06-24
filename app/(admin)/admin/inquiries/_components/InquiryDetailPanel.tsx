'use client';

import { X, Paperclip, Trash2, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import VulnerabilityDetail from '../../../../(user)/dashboard/inquiries/_components/VulnerabilityDetail';

interface InquiryDetailPanelProps {
   selectedInquiry: any;
   vulnerData: any;
   onClose: () => void;
   onDelete: () => Promise<void>;
   onDownload: (fileSeq: number, fileName: string) => Promise<void>;
}

export default function InquiryDetailPanel({
   selectedInquiry,
   vulnerData,
   onClose,
   onDelete,
   onDownload,
}: InquiryDetailPanelProps) {
   return (
      <div className="flex-1 max-w-[55%] lg:max-w-[50%] bg-card rounded-lg border border-border p-5 flex flex-col gap-3.5 relative animate-in fade-in slide-in-from-right-3 duration-200 min-w-0 self-stretch overflow-hidden">
         {/* 상세창 헤더 (제목 및 닫기/삭제 버튼) */}
         <div className="border-b border-border pb-3 pr-16 relative flex-shrink-0">
            <div className="absolute right-0 top-0 flex items-center gap-0.5">
               <button
                  onClick={onDelete}
                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-all"
                  title="문의 삭제">
                  <Trash2 className="size-4" />
               </button>
               <button
                  onClick={onClose}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-all"
                  title="상세창 닫기">
                  <X className="size-4" />
               </button>
            </div>
            <div className="flex items-start gap-2 justify-between mb-1.5">
               <h2 className="text-base font-bold text-foreground leading-snug break-all">{selectedInquiry.title}</h2>
               <span
                  className={cn(
                     'px-1.5 py-0.5 rounded text-[11px] font-semibold flex-shrink-0',
                     selectedInquiry.answeredAt ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700',
                  )}>
                  {selectedInquiry.answeredAt ? '답변 완료' : '접수'}
               </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
               등록일시:{' '}
               {selectedInquiry.createdAt ? selectedInquiry.createdAt.replace('T', ' ').substring(0, 16) : '-'}
            </p>
         </div>

         {/* 스크롤 영역 (내용, 취약점 컨텍스트, 첨부파일) */}
         <div className="flex-1 overflow-y-auto space-y-5 pr-1 min-h-0">
            {/* [A] 사용자가 작성한 문의 내용 */}
            <div className="bg-muted/30 border border-border/40 rounded-lg p-3.5 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
               {selectedInquiry.content || selectedInquiry.inquiryContent}
            </div>

            {/* [B] 오탐 문의일 경우 연동되는 취약점 상세 정보 컴포넌트 */}
            {vulnerData?.vulnerabilityId && selectedInquiry.vulnerabilityId === vulnerData.vulnerabilityId && (
               <div className="border-t border-dashed border-border pt-4">
                  <VulnerabilityDetail data={vulnerData} />
               </div>
            )}

            {/* [C] 첨부파일 영역 */}
            {selectedInquiry.attachments && selectedInquiry.attachments.length > 0 && (
               <div className="flex flex-col gap-1.5">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                     첨부파일 ({selectedInquiry.attachments.length})
                  </p>
                  <div className="space-y-1.5">
                     {selectedInquiry.attachments.map((file: any) => (
                        <div
                           key={file.filesSeq}
                           className="border border-border rounded-lg p-2 bg-background/50 flex items-center justify-between group hover:border-border/80 transition-all gap-2">
                           <div className="flex items-center gap-2 min-w-0 flex-1">
                              <div className="p-1.5 bg-muted text-muted-foreground rounded flex-shrink-0">
                                 <Paperclip className="size-3.5" />
                              </div>
                              <span className="text-[11px] font-medium text-foreground truncate" title={file.fileName}>
                                 {file.fileName}
                              </span>
                           </div>
                           <button
                              onClick={() => onDownload(file.filesSeq, file.fileName)}
                              className="px-2 py-1 bg-secondary text-secondary-foreground hover:bg-black hover:text-white dark:hover:bg-white dark:hover:bg-black rounded text-[11px] font-medium transition-all flex items-center gap-1 flex-shrink-0 shadow-xs">
                              <Download className="size-3" />
                              다운로드
                           </button>
                        </div>
                     ))}
                  </div>
               </div>
            )}
         </div>

         {/* [D] 관리자 답변 영역 (최하단 고정) */}
         <div className="border-t border-border pt-3 flex-shrink-0">
            <h3 className="text-xs font-semibold text-muted-foreground mb-2">관리자 답변</h3>
            {selectedInquiry.answer || selectedInquiry.answerContent ? (
               <div className="bg-green-50/40 dark:bg-green-950/20 border border-green-100/70 dark:border-green-900/30 rounded-lg p-3.5 text-xs text-foreground">
                  <p className="whitespace-pre-wrap leading-relaxed">
                     {selectedInquiry.answer || selectedInquiry.answerContent}
                  </p>
                  {selectedInquiry.answeredAt && (
                     <p className="text-[10px] text-muted-foreground mt-2 text-right">
                        답변일시: {selectedInquiry.answeredAt.replace('T', ' ').substring(0, 16)}
                     </p>
                  )}
               </div>
            ) : (
               <div className="border border-dashed border-amber-200/80 bg-amber-50/20 rounded-lg p-3.5 flex items-center justify-center gap-3 text-left">
                  <div className="flex items-center justify-center size-6 bg-amber-100 text-amber-700 rounded-full flex-shrink-0 text-xs">
                     ⏳
                  </div>
                  <div className="flex flex-col">
                     <p className="text-xs font-bold text-amber-900 dark:text-amber-400">답변 대기 중</p>
                     <p className="text-[10px] text-muted-foreground mt-0.5">담당자가 내용을 확인하는 중입니다.</p>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
}
