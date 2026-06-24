'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HelpCircle, Send, ArrowLeft, Paperclip, X } from 'lucide-react';
import { postInquiry } from '@/lib/inquiries';

interface CreateInquiryProps {
   onClose?: () => void; // 💡 부모 모달 제어용 프로프 추가
}

export default function CreateInquiry({ onClose }: CreateInquiryProps) {
   const router = useRouter();
   const [category, setCategory] = useState('');
   const [title, setTitle] = useState('');
   const [content, setContent] = useState('');
   const [file, setFile] = useState<File | null>(null);
   const [isSubmitting, setIsSubmitting] = useState(false);

   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
         setFile(e.target.files[0]);
      }
   };

   const removeFile = () => {
      setFile(null);
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;

      setIsSubmitting(true);
      try {
         const token = localStorage.getItem('token');
         const res = await postInquiry({ token, title, content });
         console.log('res', res);
         // 백엔드 API 통신 코드 자리
         alert('문의가 정상적으로 등록되었습니다.');

         if (onClose) {
            onClose(); // 💡 모달 모드일 때는 모달을 닫음
         }
      } catch (error) {
         console.error('문의 등록 에러:', error);
         alert('등록 중 에러가 발생했습니다.');
      } finally {
         setIsSubmitting(false);
      }
   };

   return (
      <div className="w-full max-w-3xl mx-auto px-4 py-6">
         {/* 상단 헤더 영역 - 모달일 때는 뒤로가기 아이콘을 노출하지 않음 */}
         <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
               {!onClose && (
                  <button
                     type="button"
                     onClick={() => router.back()}
                     className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground">
                     <ArrowLeft size={20} />
                  </button>
               )}
               <div>
                  <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
                     <HelpCircle className="text-primary" size={22} />
                     1:1 문의등록
                  </h1>
                  <p className="text-xs text-muted-foreground mt-1">
                     서비스 이용 중 불편한 점이나 건의사항을 남겨주시면 신속히 답변드리겠습니다.
                  </p>
               </div>
            </div>
         </div>

         {/* 입력 폼 카드 */}
         <div className="bg-card border border-border rounded-xl p-5 sm:p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-5">
               {/* 2. 문의 제목 */}
               <div>
                  <label className="block text-xs font-semibold mb-2">
                     제목 <span className="text-red-500">*</span>
                  </label>
                  <input
                     type="text"
                     placeholder="문의 내용을 요약할 수 있는 제목을 입력해 주세요."
                     value={title}
                     onChange={e => setTitle(e.target.value)}
                     className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition"
                     required
                  />
               </div>

               {/* 3. 문의 내용 */}
               <div>
                  <label className="block text-xs font-semibold mb-2">
                     내용 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                     placeholder="오류 현상에 대한 상세한 설명이나 재현 경로를 적어주시면 더 빠른 답변이 가능합니다. (최대 1000자)"
                     rows={6}
                     value={content}
                     onChange={e => setContent(e.target.value)}
                     className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition resize-none leading-relaxed"
                     maxLength={1000}
                     required
                  />
                  <div className="text-right text-[10px] text-muted-foreground mt-1">{content.length} / 1000자</div>
               </div>

               {/* 4. 파일 첨부 */}
               <div>
                  <label className="block text-xs font-semibold mb-2">파일 첨부</label>
                  {!file ? (
                     <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-input bg-background rounded-xl cursor-pointer hover:bg-muted/50 transition">
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                           <Paperclip size={20} className="mb-1" />
                           <p className="text-xs">클릭하여 스크린샷 또는 파일 업로드</p>
                           <p className="text-[10px] text-muted-foreground/70 mt-0.5">PNG, JPG, PDF (최대 10MB)</p>
                        </div>
                        <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileChange} />
                     </label>
                  ) : (
                     <div className="flex items-center justify-between p-2.5 bg-muted/60 border border-border rounded-xl">
                        <div className="flex items-center gap-2 text-xs min-w-0">
                           <Paperclip size={14} className="text-muted-foreground flex-shrink-0" />
                           <span className="font-medium truncate">{file.name}</span>
                           <span className="text-[10px] text-muted-foreground/70 flex-shrink-0">
                              ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                           </span>
                        </div>
                        <button
                           type="button"
                           onClick={removeFile}
                           className="p-1 hover:bg-background rounded-md text-muted-foreground hover:text-red-500 transition-colors">
                           <X size={14} />
                        </button>
                     </div>
                  )}
               </div>

               {/* 하단 제어 단추 */}
               <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                  <button
                     type="button"
                     onClick={onClose ? onClose : () => router.back()} // 💡 취소 버튼 클릭 시에도 상위 모달 닫기 대응
                     className="px-4 py-2 rounded-xl border border-input text-xs font-medium hover:bg-muted transition">
                     취소
                  </button>
                  <button
                     type="submit"
                     disabled={isSubmitting}
                     className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-semibold hover:opacity-90 transition disabled:opacity-50">
                     <Send size={14} />
                     {isSubmitting ? '등록 중...' : '문의하기'}
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
}
