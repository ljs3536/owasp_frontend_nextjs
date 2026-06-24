"use client";

import AuditLogsContent from "./_components/AuditLogsContent";

export default function AdminAuditLogsPage() {
  return (
    <div className="flex flex-col gap-6 h-fit">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold">감사 이력 목록</h1>
        <p className="text-muted-foreground text-sm">관리자 / 감사이력</p>
      </div>

      {/* Main Content */}
      <AuditLogsContent pageSize={10} />
    </div>
  );
}
