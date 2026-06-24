'use client';
import ScanHistoryContent from './_components/ScanHistoryContent'; // 💡 새로 만든 컴포넌트 임포트

export default function ScanHistoryPage() {
   return (
      <div className="flex flex-col gap-6">
         {/* Page Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold">스캔 이력</h1>
               <p className="text-muted-foreground text-sm">홈 / 스캔이력</p>
            </div>
         </div>

         {/* Main Content Component 연동 */}
         <ScanHistoryContent pageSize={10} />
      </div>
   );
}
