'use client';

import React, { useState } from 'react';
import { X, Paperclip } from 'lucide-react';
import { postNotices } from '@/lib/notices';

interface NoticeFormProps {
   isOpen: boolean;
   onClose: () => void;
   onSuccess: () => void; // 등록 성공 후 메인 리스트를 새로고침하기 위한 콜백 함수
}

export default function NoticeForm({ isOpen, onClose, onSuccess }: NoticeFormProps) {
   const [newTitle, setNewTitle] = useState('');
   const [newContent, setNewContent] = useState('');
   const [selectedFile, setSelectedFile] = useState<File[]>([]);
   const [isSubmitting, setIsSubmitting] = useState(false);

   if (!isOpen) return null;

   // 폼 닫힐 때 상태를 깨끗하게 비워주는 헬퍼 함수
   const handleClose = () => {
      setNewTitle('');
      setNewContent('');
      setSelectedFile([]);
      onClose();
   };

   // 새 공지사항 등록 제출 핸들러
   const handleCreateSubmit = async () => {
      if (!newTitle.trim() || !newContent.trim()) {
         alert('제목과 내용을 모두 입력해주세요.');
         return;
      }

      try {
         setIsSubmitting(true);
         const token = localStorage.getItem('token');
         const formData = new FormData();
         formData.append('title', newTitle);
         formData.append('content', newContent);

         if (selectedFile && selectedFile.length > 0) {
            selectedFile.forEach(file => formData.append('files', file));
         }

         await postNotices(token, formData);

         alert('새 공지사항이 등록되었습니다.');
         handleClose(); // 폼 초기화 및 닫기
         onSuccess(); // 메인 페이지 리스트 갱신 트리거
      } catch (error) {
         console.error('등록 실패:', error);
         alert('공지사항 등록에 실패했습니다.');
      } finally {
         setIsSubmitting(false);
      }
   };

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-200">
         <div className="bg-card w-full max-w-xl rounded-lg border border-border shadow-lg flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* 헤더 영역 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
               <h2 className="text-lg font-semibold text-foreground">새 공지사항 등록</h2>
               <button
                  type="button"
                  onClick={handleClose}
                  className="p-1.5 hover:bg-muted rounded-md text-muted-foreground transition-colors">
                  <X className="size-5" />
               </button>
            </div>

            {/* 입력 본문 영역 */}
            <div className="p-6 flex flex-col gap-4">
               {/* 제목 입력 */}
               <div>
                  <label className="block text-sm font-medium mb-1.5 text-muted-foreground">제목</label>
                  <input
                     type="text"
                     placeholder="공지사항 제목을 입력하세요"
                     value={newTitle}
                     onChange={e => setNewTitle(e.target.value)}
                     className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                  />
               </div>

               {/* 내용 입력 */}
               <div>
                  <label className="block text-sm font-medium mb-1.5 text-muted-foreground">내용</label>
                  <textarea
                     placeholder="공지사항 내용을 입력하세요"
                     value={newContent}
                     onChange={e => setNewContent(e.target.value)}
                     rows={8}
                     className="w-full p-4 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm resize-none leading-relaxed"
                  />
               </div>

               {/* 첨부 파일 영역 */}
               <div>
                  <label className="block text-sm font-medium mb-1.5 text-muted-foreground">첨부파일</label>
                  <div className="flex flex-col gap-1.5">
                     <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 px-3 py-2 border border-input rounded-md bg-background hover:bg-muted text-xs font-medium cursor-pointer transition-colors shadow-sm">
                           <Paperclip className="size-3.5 text-muted-foreground" />
                           파일 선택
                           <input
                              type="file"
                              multiple={true}
                              className="hidden"
                              onChange={e => {
                                 if (e.target.files) {
                                    const newFiles = Array.from(e.target.files);
                                    setSelectedFile(prev => [...prev, ...newFiles]);
                                 }
                              }}
                           />
                        </label>
                        {selectedFile.length > 0 && (
                           <button
                              type="button"
                              onClick={() => setSelectedFile([])}
                              className="p-1 hover:bg-muted rounded text-muted-foreground text-xs flex items-center gap-1 border">
                              전체 비우기 <X className="size-3" />
                           </button>
                        )}
                     </div>

                     {selectedFile.length > 0 ? (
                        <div className="flex flex-col gap-1 bg-muted/40 p-2 rounded-md border max-h-[100px] overflow-y-auto">
                           {selectedFile.map((f, idx) => (
                              <div
                                 key={idx}
                                 className="flex items-center justify-between text-xs text-muted-foreground">
                                 <span className="truncate max-w-[340px]">{f.name}</span>
                                 <button
                                    type="button"
                                    onClick={() => setSelectedFile(prev => prev.filter((_, i) => i !== idx))}
                                    className="text-[10px] text-red-500 hover:underline">
                                    제거
                                 </button>
                              </div>
                           ))}
                        </div>
                     ) : (
                        <span className="text-xs text-muted-foreground">선택된 파일 없음</span>
                     )}
                  </div>
               </div>

               {/* 하단 제어 버튼 */}
               <div className="flex justify-end gap-2 pt-4 border-t mt-2">
                  <button
                     type="button"
                     onClick={handleClose}
                     className="px-4 py-2 border rounded-md text-sm hover:bg-muted">
                     취소
                  </button>
                  <button
                     type="button"
                     disabled={isSubmitting}
                     onClick={handleCreateSubmit}
                     className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                     {isSubmitting ? '등록 중...' : '등록'}
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
}
