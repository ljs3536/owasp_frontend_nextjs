'use client';

import InquiriesContent from './_components/InquiriesContent';

export default function AdminInquiriesPage() {
   return (
      <div className="flex flex-col gap-6 h-fit">
         {/* Page Header */}
         <div>
            <h1 className="text-2xl font-bold">문의 이력 관리</h1>
            <p className="text-muted-foreground text-sm">관리자 / 문의이력</p>
         </div>

         {/* Main Content */}
         <InquiriesContent pageSize={10} />
      </div>
   );
}
