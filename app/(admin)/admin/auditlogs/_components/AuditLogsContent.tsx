"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Search, X, Paperclip, Trash2, Download } from "lucide-react";
import { postList, postDetail } from "@/lib/auditlogs";
import AuditLogDetailPanel from "./AuditLogDetailPanel";
const statusBadge = (status: string) => {
  const styles: Record<string, string> = {
    접수: "bg-blue-100 text-blue-700",
    "답변 완료": "bg-green-100 text-green-700",
  };
  return styles[status] || "bg-gray-100 text-gray-700";
};

interface AuditLogsContentProps {
  pageSize?: number;
}

export default function AuditLogsContent({
  pageSize = 10,
}: AuditLogsContentProps) {
  const [allAuditLogs, setAllAuditLogs] = useState<any[]>([]);
  const [selectedAuditLog, setSelectedAuditLog] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [actionResultFilter, setActionResultFilter] = useState("전체");
  const todayStr = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchEventType, setSearchEventType] = useState("");

  const [finalQueryParams, setFinalQueryParams] = useState({
    actionResult: "전체",
    eventType: "",
    startDate: "",
    endDate: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const isFetching = useRef(false);

  const fetchListData = async () => {
    if (isFetching.current) return;
    isFetching.current = true;
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");

      const eventTypeParam =
        finalQueryParams.eventType.trim() === ""
          ? undefined
          : finalQueryParams.eventType.trim();
      const actionResultParam =
        finalQueryParams.actionResult === "전체"
          ? undefined
          : finalQueryParams.actionResult;
      const startDateParam =
        finalQueryParams.startDate === ""
          ? undefined
          : finalQueryParams.startDate;
      const endDateParam =
        finalQueryParams.endDate === "" ? undefined : finalQueryParams.endDate;

      const requestPayload = {
        eventType: eventTypeParam,
        actionResult: actionResultParam,
        startDate: startDateParam,
        endDate: endDateParam,
        outputCount: Number(pageSize),
        page: Number(currentPage),
      };

      const result = await postList(token, requestPayload);

      if (result?.data?.content) {
        setAllAuditLogs(result.data.content);
        setTotalCount(result.data.totalCount || 0);
        setTotalPages(result.data.totalPages || 1);
      } else if (Array.isArray(result?.data)) {
        setAllAuditLogs(result.data);
        setTotalCount(result.data.length);
        setTotalPages(1);
      } else {
        setAllAuditLogs([]);
      }
    } catch (error: any) {
      console.error("리스트 조회 실패:", error);
      let errorRawString = error.message || String(error);

      try {
        // 2. 만약 문자열이 "Error: {" 으로 시작한다면 앞부분을 잘라냄
        if (errorRawString.startsWith("Error: ")) {
          errorRawString = errorRawString.replace("Error: ", "").trim();
        }

        // 3. 순수 JSON 부분만 파싱
        const errorObj = JSON.parse(errorRawString);

        // 4. 💡 객체 통째로 alert를 띄우면 [object Object]로 나오므로 .message를 출력!
        alert(errorObj.message || "리스트 조회 중 오류가 발생했습니다.");
      } catch (parseError) {
        // 만약 에러 메시지가 JSON 형식이 아닌 일반 문자열일 경우를 대비한 예외 처리(Fallback)
        alert(errorRawString || "리스트 조회 중 오류가 발생했습니다.");
      }
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  };

  useEffect(() => {
    fetchListData();
  }, [currentPage, finalQueryParams, pageSize]);

  const handleAuditLogClick = async (auditLog: any) => {
    try {
      const token = localStorage.getItem("token");
      const targetId = auditLog.auditSeq;
      const result = await postDetail(token, targetId);

      if (result?.data) {
        setSelectedAuditLog(result.data);
      } else {
        setSelectedAuditLog(result);
      }
    } catch (error) {
      alert("상세 데이터를 가져오는데 실패했습니다.");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFinalQueryParams({
      actionResult: actionResultFilter,
      eventType: searchEventType.trim(),
      startDate: startDate,
      endDate: endDate,
    });
    setCurrentPage(1);
  };

  return (
    <div className="flex-1 flex gap-4 min-h-0 items-stretch w-full overflow-hidden">
      {/* 1. AuditLog List Container */}
      <div className="bg-card rounded-lg border border-border flex flex-col transition-all duration-300 min-w-0 flex-1">
        {/* 검색 폼 - Wrap을 제거하고 그리드 배치로 미디어 쿼리 밸런싱 */}
        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-4 border-b border-border w-full items-center"
        >
          <div className="sm:col-span-2 md:col-span-1.5 flex items-center">
            <h3 className="font-semibold text-sm whitespace-nowrap">
              감사 이력
            </h3>
          </div>

          <div className="sm:col-span-3 md:col-span-2">
            <select
              value={actionResultFilter}
              onChange={(e) => setActionResultFilter(e.target.value)}
              className="w-full h-9 px-2 border border-input rounded-md text-xs bg-background cursor-pointer outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="전체">전체 상태</option>
              <option value="SUCCESS">성공</option>
              <option value="FAIL">실패</option>
            </select>
          </div>

          <div className="sm:col-span-4 md:col-span-4 flex items-center gap-1">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate || todayStr}
              className="w-full h-9 px-1.5 border border-input rounded-md text-xs bg-background text-muted-foreground focus:text-foreground outline-none"
            />
            <span className="text-muted-foreground text-xs flex-shrink-0">
              ~
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || undefined}
              max={todayStr}
              className="w-full h-9 px-1.5 border border-input rounded-md text-xs bg-background text-muted-foreground focus:text-foreground outline-none"
            />
          </div>

          <div className="sm:col-span-2 md:col-span-3 relative">
            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="사건유형 검색"
              value={searchEventType}
              onChange={(e) => setSearchEventType(e.target.value)}
              className="w-full h-9 pl-8 pr-2 border border-input rounded-md text-xs bg-background outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div className="sm:col-span-1 md:col-span-1">
            <button
              type="submit"
              className="w-full h-9 bg-black dark:bg-white text-white dark:text-black rounded-md font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-1 shadow-sm"
            >
              <Search className="size-3.5" />
              <span className="text-xs hidden md:inline">검색</span>
            </button>
          </div>
        </form>

        {/* Table Panel */}
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-muted/40 sticky top-0 z-10 border-b border-border">
              <tr>
                <th className="p-3 font-medium text-muted-foreground w-16 text-center">
                  번호
                </th>
                <th className="p-3 font-medium text-muted-foreground w-16">
                  사건유형
                </th>
                <th className="p-3 font-medium text-muted-foreground w-20 text-center">
                  작업자
                </th>
                <th className="p-3 font-medium text-muted-foreground w-20 text-center">
                  대상자
                </th>
                <th className="p-3 font-medium text-muted-foreground w-20 text-center">
                  작업결과
                </th>
                <th className="p-3 font-medium text-muted-foreground w-28">
                  등록 일시
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-10 text-muted-foreground"
                  >
                    데이터를 불러오는 중입니다...
                  </td>
                </tr>
              ) : allAuditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-10 text-muted-foreground"
                  >
                    조회된 감사 이력이 없습니다.
                  </td>
                </tr>
              ) : (
                allAuditLogs.map((auditLog, index) => (
                  <tr
                    key={auditLog.AuditLogSeq}
                    className={cn(
                      "border-b border-border/60 cursor-pointer transition-colors",
                      selectedAuditLog?.auditSeq === auditLog.auditSeq
                        ? "bg-muted/80 font-medium"
                        : "hover:bg-muted/30",
                    )}
                    onClick={() => handleAuditLogClick(auditLog)}
                  >
                    <td className="p-3 text-muted-foreground text-center">
                      {(currentPage - 1) * pageSize + index + 1}
                    </td>
                    <td className="p-3 max-w-[160px] truncate font-medium text-foreground">
                      {auditLog.eventType}
                    </td>
                    <td className="p-3 text-center">{auditLog.subjectId}</td>
                    <td className="p-3 text-center">{auditLog.targetId}</td>
                    <td className="p-3 text-center">{auditLog.actionResult}</td>
                    <td className="p-3 text-muted-foreground">
                      {auditLog.createdAt
                        ? auditLog.createdAt.replace("T", " ").substring(0, 16)
                        : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Panel */}
        <div className="flex items-center justify-between p-3 border-t border-border mt-auto bg-card">
          <span className="text-[11px] text-muted-foreground">
            {currentPage} / {totalPages} 페이지 (총 {totalCount}건)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors"
            >
              &lt;&lt;
            </button>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors"
            >
              이전
            </button>
            <button
              type="button"
              className="px-2.5 py-0.5 border border-transparent rounded text-[11px] bg-black dark:bg-white text-white dark:text-black font-semibold cursor-default"
            >
              {currentPage}
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors"
            >
              다음
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="px-2 py-1 border border-input rounded text-[11px] disabled:opacity-30 hover:bg-muted transition-colors"
            >
              &gt;&gt;
            </button>
          </div>
        </div>
      </div>
      {selectedAuditLog && (
        <AuditLogDetailPanel
          selectedAuditLog={selectedAuditLog}
          onClose={() => setSelectedAuditLog(null)}
        />
      )}
    </div>
  );
}
