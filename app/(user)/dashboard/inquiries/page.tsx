'use client';

import { useState } from 'react';
import InquiriesContent from '../../../(admin)/admin/inquiries/_components/InquiriesContent';
import { X } from 'lucide-react';
import CreateInquiry from './_components/CreateInquiry';

export default function InquiriesPage() {
   const [isOpenModal, setIsOpenModal] = useState(false);
   // 리스트 컴포넌트를 강제 리프레시하기 위한 상태값
   const [refreshKey, setRefreshKey] = useState(0);

   const handleCloseModal = () => {
      setIsOpenModal(false);
      setRefreshKey(prev => prev + 1); // 💡 모달이 닫힐 때 key를 변경하여 목록 새로고침 촉발
   };

   return (
      <div className="flex flex-col gap-6 h-fit relative w-full">
         {/* Page Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold">문의 이력</h1>
               <p className="text-muted-foreground text-sm">홈 / 문의이력</p>
            </div>
            {/* 밸런스를 위해 버튼을 타이틀 우측 정렬 라인으로 이동 */}
            <button
               type="button"
               onClick={() => setIsOpenModal(true)}
               className="px-3 py-1.5 bg-black dark:bg-white text-white dark:text-black rounded-xl text-xs font-semibold hover:opacity-80 transition-all shadow-sm">
               <span>+ 문의하기</span>
            </button>
         </div>

         {/* 모달 오버레이 */}
         {isOpenModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
               <div className="bg-background border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl relative p-2">
                  {/* 우측 상단 닫기 X 버튼 */}
                  <button
                     onClick={handleCloseModal}
                     className="absolute right-6 top-6 p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors z-10">
                     <X size={18} />
                  </button>

                  {/* 폼 컴포넌트에 onClose 전달 */}
                  <CreateInquiry onClose={handleCloseModal} />
               </div>
            </div>
         )}

         {/* Main Content (key 바인딩으로 자동 리프레시 대응) */}
         <InquiriesContent key={refreshKey} pageSize={10} />
      </div>
   );
}
