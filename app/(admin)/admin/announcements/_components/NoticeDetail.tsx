'use client';

import React, { useState, useEffect } from 'react';
import { Paperclip, Trash2, X, Edit } from 'lucide-react';
import { NoticeItem, putNoticeId, postFileSeqDelete, postDelete } from '@/lib/notices';

interface NoticeDetailProps {
   notice: NoticeItem | null;
   isDetailLoading: boolean;
   onClose: () => void;
   onRefreshList: (action?: 'delete' | 'update') => void;
   handleFileDownload: (filesSeq: number, fileName: string) => void | Promise<void>;
}
export default function NoticeDetail({
   notice,
   isDetailLoading,
   onClose,
   onRefreshList,
   handleFileDownload,
}: NoticeDetailProps) {
   // 📦 수정 관련 상태들을 부모에게서 여기로 완전 격리
   const [isEditing, setIsEditing] = useState(false);
   const [editTitle, setEditTitle] = useState('');
   const [editContent, setEditContent] = useState('');
   const [editFile, setEditFile] = useState<File[]>([]);
   const [deletedFileSeqs, setDeletedFileSeqs] = useState<number[]>([]);
   const [isSaving, setIsSaving] = useState(false);

   // 🔄 선택된 공지사항(notice)이 바뀌거나 닫힐 때 상태 초기화
   useEffect(() => {
      if (notice) {
         setEditTitle(notice.title || '');
         setEditContent(notice.content || '');
         setEditFile([]);
         setDeletedFileSeqs([]);
         setIsEditing(false);
      }
   }, [notice]);

   if (!notice) return null;

   // 🛠️ 수정 모드 진입 핸들러
   const handleEdit = () => {
      setEditTitle(notice.title || '');
      setEditContent(notice.content || '');
      setEditFile([]);
      setDeletedFileSeqs([]);
      setIsEditing(true);
   };

   // 💾 수정사항 최종 저장 핸들러
   const handleSave = async () => {
      if (!editTitle.trim() || !editContent.trim()) {
         alert('제목과 내용을 모두 입력해주세요.');
         return;
      }

      try {
         setIsSaving(true);
         const token = localStorage.getItem('token');

         // 1. 삭제 선택한 기존 파일 처리
         if (deletedFileSeqs.length > 0) {
            for (const fileSeq of deletedFileSeqs) {
               await postFileSeqDelete(token, notice.noticeSeq, fileSeq);
            }
         }

         // 2. 본문 내용 수정 및 새 파일 업로드
         await putNoticeId(token, notice.noticeSeq, { title: editTitle, content: editContent }, editFile);

         alert('공지사항이 성공적으로 수정되었습니다.');
         setIsEditing(false);

         // 💡 중요: 'update'를 전달해 부모가 수정된 최신 상세 데이터를 서버에서 새로 가져오게 합니다.
         onRefreshList('update');
      } catch (error: any) {
         console.error('수정 작업 실패:', error);
         alert(error.message || '공지사항 수정 중 오류가 발생했습니다.');
      } finally {
         setIsSaving(false);
      }
   };

   const handleDelete = async () => {
      if (confirm('이 공지사항을 정말 삭제하시겠습니까?')) {
         try {
            setIsSaving(true);
            const token = localStorage.getItem('token');
            await postDelete(token, notice.noticeSeq);

            alert('공지사항이 성공적으로 삭제되었습니다.');
            onClose(); // 우측 상세 패널을 먼저 닫고

            // 💡 중요: 부모에게 명시적으로 'delete' 문자열을 넘겨 유령 데이터 조회 에러를 원천 차단합니다.
            onRefreshList('delete');
         } catch (error: any) {
            console.error('삭제 작업 실패:', error);
            alert(error.message || '공지사항 삭제 중 오류가 발생했습니다.');
         } finally {
            setIsSaving(false);
         }
      }
   };

   return (
      <div className="flex-1 bg-card rounded-lg border border-border flex flex-col min-h-0 overflow-hidden">
         {/* 1. Header 영역 */}
         <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
            <h2 className="text-lg font-semibold">{isEditing ? '공지사항 수정' : '공지사항 상세'}</h2>
            <div className="flex items-center gap-1">
               {!isEditing && (
                  <>
                     <button
                        onClick={handleEdit}
                        className="p-2 hover:bg-muted rounded-md text-muted-foreground hover:text-foreground transition-colors"
                        title="수정하기">
                        <Edit className="size-4" />
                     </button>
                     <button
                        onClick={handleDelete}
                        className="p-2 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive transition-colors"
                        title="삭제하기">
                        <Trash2 className="size-4" />
                     </button>
                  </>
               )}
               <button
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-md text-muted-foreground transition-colors">
                  <X className="size-5" />
               </button>
            </div>
         </div>

         {/* 2. Content 영역 */}
         <div className="h-0 flex-1 overflow-y-auto p-6 bg-background/30 flex flex-col">
            {isDetailLoading || isSaving ? (
               <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground animate-pulse">
                  로딩 중...
               </div>
            ) : isEditing ? (
               <div className="flex flex-col gap-4 flex-1">
                  <div>
                     <label className="block text-sm font-medium mb-1 text-muted-foreground">제목</label>
                     <input
                        type="text"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        className="w-full px-4 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                     />
                  </div>
                  <div className="flex-1 flex flex-col min-h-0">
                     <label className="block text-sm font-medium mb-1 text-muted-foreground">내용</label>
                     <textarea
                        value={editContent}
                        onChange={e => setEditContent(e.target.value)}
                        className="w-full flex-1 p-4 border border-input rounded-md bg-background resize-none text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                     />
                  </div>

                  {/* 첨부파일 관리 */}
                  <div>
                     <label className="block text-sm font-medium mb-1 text-muted-foreground">첨부파일 관리</label>
                     <div className="space-y-3">
                        {notice.attachments && notice.attachments.length > 0 && (
                           <div className="space-y-1.5">
                              <span className="text-[11px] font-semibold text-muted-foreground block">
                                 기존 첨부파일 목록:
                              </span>
                              {notice.attachments.map((file, index) => {
                                 const isFileDeleted = deletedFileSeqs.includes(file.filesSeq);
                                 return (
                                    <div
                                       key={file.filesSeq || index}
                                       className="flex items-center gap-2 bg-muted/50 p-1.5 rounded-md text-xs">
                                       <span
                                          className={`truncate max-w-[250px] ${isFileDeleted ? 'line-through text-muted-foreground/60' : ''}`}>
                                          {file.fileName}
                                       </span>
                                       <button
                                          type="button"
                                          onClick={() => {
                                             if (isFileDeleted) {
                                                setDeletedFileSeqs(prev => prev.filter(seq => seq !== file.filesSeq));
                                             } else if (window.confirm('파일을 삭제하시겠습니까?')) {
                                                setDeletedFileSeqs(prev => [...prev, file.filesSeq]);
                                             }
                                          }}
                                          className={`ml-auto text-[10px] hover:underline ${isFileDeleted ? 'text-muted-foreground' : 'text-red-500'}`}>
                                          {isFileDeleted ? '삭제 취소' : '삭제'}
                                       </button>
                                    </div>
                                 );
                              })}
                           </div>
                        )}

                        {/* 새 파일 대기열 */}
                        <div className="flex flex-col gap-1.5">
                           <div className="flex items-center gap-2">
                              <label className="flex items-center gap-2 px-3 py-1.5 border border-input rounded-md bg-background hover:bg-muted text-xs font-medium cursor-pointer transition-colors shadow-sm">
                                 <Paperclip className="size-3.5 text-muted-foreground" />
                                 새 파일 추가
                                 <input
                                    type="file"
                                    multiple
                                    className="hidden"
                                    onChange={e => {
                                       if (e.target.files) {
                                          setEditFile(prev => [...prev, ...Array.from(e.target.files!)]);
                                       }
                                    }}
                                 />
                              </label>
                              {editFile.length > 0 && (
                                 <button
                                    type="button"
                                    onClick={() => setEditFile([])}
                                    className="p-1 hover:bg-muted rounded text-muted-foreground text-xs flex items-center gap-1 border">
                                    전체 비우기 <X className="size-3" />
                                 </button>
                              )}
                           </div>

                           {editFile.length > 0 && (
                              <div className="flex flex-col gap-1 bg-blue-50/50 p-2 rounded-md border border-blue-100">
                                 <span className="text-[10px] font-semibold text-blue-600 block">
                                    업로드 예정 파일:
                                 </span>
                                 {editFile.map((f, idx) => (
                                    <div
                                       key={idx}
                                       className="flex items-center justify-between text-xs text-blue-700 font-medium">
                                       <span className="truncate max-w-[280px]">{f.name}</span>
                                       <button
                                          type="button"
                                          onClick={() => setEditFile(prev => prev.filter((_, i) => i !== idx))}
                                          className="text-[10px] text-red-400 hover:text-red-600 font-normal">
                                          제거
                                       </button>
                                    </div>
                                 ))}
                              </div>
                           )}
                        </div>
                     </div>
                  </div>

                  {/* 하단 액션 버튼 */}
                  <div className="flex justify-end gap-2 pt-2 border-t mt-auto">
                     <button onClick={() => setIsEditing(false)} className="px-4 py-2 border rounded-md text-sm">
                        취소
                     </button>
                     <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
                        저장
                     </button>
                  </div>
               </div>
            ) : (
               <div className="flex flex-col flex-1">
                  <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-muted/40 rounded-lg text-sm flex-shrink-0">
                     <div>
                        <p className="text-xs text-muted-foreground">작성자</p>
                        <p className="font-medium">{notice.authorId}</p>
                     </div>
                     <div>
                        <p className="text-xs text-muted-foreground">등록일시</p>
                        <p className="font-medium">{notice.createdAt?.split('T')[0]}</p>
                     </div>
                  </div>

                  <h3 className="text-base font-bold mb-3 border-b pb-2">{notice.title}</h3>
                  <div className="flex-1 p-4 bg-muted/10 border rounded-lg overflow-y-auto mb-4 text-sm leading-relaxed whitespace-pre-wrap">
                     {notice.content || <span className="text-muted-foreground italic">본문 내용이 없습니다.</span>}
                  </div>

                  {/* 다운로드 목록 */}
                  <div className="p-4 bg-muted/5 border rounded-lg flex flex-col gap-1.5 flex-shrink-0">
                     <p className="text-xs font-semibold text-muted-foreground mb-1">첨부파일 목록</p>
                     <div className="flex flex-col gap-1.5">
                        {notice.attachments && notice.attachments.length > 0 ? (
                           notice.attachments.map((file, index) => (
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
            )}
         </div>
      </div>
   );
}
