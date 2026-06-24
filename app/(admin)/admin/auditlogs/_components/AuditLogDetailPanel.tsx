"use client";

import { X, Paperclip, Trash2, Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuditLogDetailPanelProps {
  selectedAuditLog: any;
  onClose: () => void;
}

export default function AuditLogDetailPanel({
  selectedAuditLog,
  onClose,
}: AuditLogDetailPanelProps) {
  return (
    <div className="flex-1 max-w-[55%] lg:max-w-[50%] bg-card rounded-lg border border-border p-5 flex flex-col gap-3.5 relative animate-in fade-in slide-in-from-right-3 duration-200 min-w-0 self-stretch overflow-hidden">
      {/* 상세창 헤더 (제목 및 닫기/삭제 버튼) */}
      <div className="border-b border-border pb-3 pr-16 relative flex-shrink-0">
        <div className="absolute right-0 top-0 flex items-center gap-0.5">
          <button
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-all"
            title="상세창 닫기"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex items-start gap-2 justify-between mb-1.5">
          <h2 className="text-base font-bold text-foreground leading-snug break-all">
            {selectedAuditLog.eventType}
          </h2>
          <span
            className={cn(
              "px-1.5 py-0.5 rounded text-[11px] font-semibold flex-shrink-0",
              selectedAuditLog.actionResult === "SUCCESS"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700",
            )}
          >
            {selectedAuditLog.actionResult}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          등록일시:{" "}
          {selectedAuditLog.createdAt
            ? selectedAuditLog.createdAt.replace("T", " ").substring(0, 16)
            : "-"}
        </p>
      </div>

      {/* 스크롤 영역 (내용, 취약점 컨텍스트, 첨부파일) */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1 min-h-0">
        {/* 작업 상세 내용 */}
        <div className="bg-muted/30 border border-border/40 rounded-lg p-3.5 text-xs leading-relaxed text-foreground whitespace-pre-wrap">
          {selectedAuditLog.actionDetail}
        </div>
      </div>

      {/* 작업자 영역 (최하단 고정) */}
      <div className="border-t border-border pt-3 flex-shrink-0">
        <h3 className="text-xs font-semibold text-muted-foreground mb-2">
          작업자
        </h3>
        <div className="bg-green-50/40 dark:bg-green-950/20 border border-green-100/70 dark:border-green-900/30 rounded-lg p-3.5 text-xs text-foreground">
          <p className="whitespace-pre-wrap leading-relaxed">
            {selectedAuditLog.subjectId}
          </p>
        </div>
      </div>

      {/* 대상자 영역 (최하단 고정) */}
      <div className="border-t border-border pt-3 flex-shrink-0">
        <h3 className="text-xs font-semibold text-muted-foreground mb-2">
          대상자
        </h3>
        <div className="bg-green-50/40 dark:bg-green-950/20 border border-green-100/70 dark:border-green-900/30 rounded-lg p-3.5 text-xs text-foreground">
          <p className="whitespace-pre-wrap leading-relaxed">
            {selectedAuditLog.targetId}
          </p>
        </div>
      </div>
    </div>
  );
}
