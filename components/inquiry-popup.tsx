'use client';

import { useState } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import { postInquiry } from '../lib/inquiries';

interface Vulnerability {
   id: number;
   severity: string;
   type: string;
   cwe: string;
   file: string;
   line: number;
}

interface InquiryPopupProps {
   vulnerability: Vulnerability;
   onClose: () => void;
}

export function InquiryPopup({ vulnerability, onClose }: InquiryPopupProps) {
   const [title, setTitle] = useState(
      `[오탐 문의] ${vulnerability.type} - ${vulnerability.file}:${vulnerability.line}`,
   );
   const [content, setContent] = useState('');
   const [files, setFiles] = useState<File[]>([]);
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [isSubmitted, setIsSubmitted] = useState(false);

   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
         setFiles([...files, ...Array.from(e.target.files)]);
      }
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      setIsSubmitting(true);

      try {
         const result = await postInquiry(title, content, files);

         console.log(result);

         setIsSubmitted(true);

         setTimeout(() => {
            onClose();
         }, 1500);
      } catch (error) {
         console.error(error);
         alert('문의 접수 실패');
      } finally {
         setIsSubmitting(false);
      }
   };

   if (isSubmitted) {
      return (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-card rounded-lg border border-border p-8 max-w-md w-full mx-4 text-center">
               <div className="size-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="size-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
               </div>
               <h3 className="text-lg font-semibold mb-2">문의가 접수되었습니다</h3>
               <p className="text-muted-foreground text-sm">담당자 검토 후 답변드리겠습니다.</p>
            </div>
         </div>
      );
   }

   return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
         <div className="bg-card rounded-lg border border-border w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
               <h2 className="text-lg font-semibold">오탐 문의 접수</h2>
               <button onClick={onClose} className="p-2 hover:bg-muted rounded-md transition-colors">
                  <X className="size-5" />
               </button>
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6">
               {/* Vulnerability Info */}
               <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-muted-foreground mb-2">문의 대상 취약점</p>
                  <div className="flex items-center gap-3">
                     <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium">
                        {vulnerability.severity}
                     </span>
                     <span className="font-medium">{vulnerability.type}</span>
                     <span className="text-muted-foreground text-sm">{vulnerability.cwe}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 font-mono">
                     {vulnerability.file}:{vulnerability.line}
                  </p>
               </div>

               {/* Title */}
               <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                     제목 <span className="text-destructive">*</span>
                  </label>
                  <input
                     type="text"
                     value={title}
                     onChange={e => setTitle(e.target.value)}
                     required
                     className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                     placeholder="문의 제목을 입력하세요"
                  />
               </div>

               {/* Content */}
               <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                     상세 내용 <span className="text-destructive">*</span>
                  </label>
                  <textarea
                     value={content}
                     onChange={e => setContent(e.target.value)}
                     required
                     rows={6}
                     className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                     placeholder="오탐으로 판단한 사유와 관련 정보를 상세히 기재해 주세요.

예시:
- 해당 코드는 실제로 사용자 입력을 받지 않습니다.
- 이미 상위 레이어에서 입력값 검증이 완료됩니다.
- 테스트 코드로 실제 서비스에서는 사용되지 않습니다."
                  />
               </div>

               {/* File Upload */}
               <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                     첨부파일 <span className="text-muted-foreground font-normal">(선택)</span>
                  </label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 hover:border-primary/50 transition-colors">
                     <label className="flex flex-col items-center cursor-pointer">
                        <Upload className="size-8 text-muted-foreground mb-2" />
                        <span className="text-sm text-muted-foreground">클릭하거나 파일을 드래그하여 업로드</span>
                        <span className="text-xs text-muted-foreground mt-1">최대 10MB, 이미지/문서 파일 지원</span>
                        <input
                           type="file"
                           onChange={handleFileChange}
                           multiple
                           className="hidden"
                           accept="image/*,.pdf,.doc,.docx,.txt"
                        />
                     </label>
                  </div>

                  {/* Uploaded Files */}
                  {files.length > 0 && (
                     <div className="mt-3 flex flex-col gap-2">
                        {files.map((file, index) => (
                           <div key={index} className="flex items-center justify-between px-3 py-2 bg-muted rounded-md">
                              <div className="flex items-center gap-2">
                                 <FileText className="size-4 text-muted-foreground" />
                                 <span className="text-sm truncate max-w-xs">{file.name}</span>
                                 <span className="text-xs text-muted-foreground">
                                    ({(file.size / 1024).toFixed(1)} KB)
                                 </span>
                              </div>
                              <button
                                 type="button"
                                 onClick={() => removeFile(index)}
                                 className="p-1 hover:bg-background rounded">
                                 <X className="size-4 text-muted-foreground" />
                              </button>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
            </form>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
               <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-border rounded-md text-sm font-medium hover:bg-muted transition-colors">
                  취소
               </button>
               <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !title || !content}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {isSubmitting ? '접수 중...' : '문의 접수'}
               </button>
            </div>
         </div>
      </div>
   );
}
