'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { postList, MemberData } from '@/lib/members';
import { cn } from '@/lib/utils';
import { Search, X, ChevronLeft } from 'lucide-react';

const statusBadge = (status: string) => {
   const styles: Record<string, string> = {
      활성: 'bg-green-100 text-green-700',
      휴면: 'bg-gray-100 text-gray-700',
      비활성: 'bg-red-100 text-red-700',
   };
   return styles[status] || 'bg-gray-100 text-gray-700';
};

export default function AdminMembersPage() {
   const [members, setMembers] = useState<MemberData[]>([]);
   const [selectedMember, setSelectedMember] = useState<MemberData | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   // 💡 1. 입력창의 임시 상태값 (실시간 타이핑 반영)
   const [idInput, setIdInput] = useState('');
   const [nameInput, setNameInput] = useState('');
   const [orgInput, setOrgInput] = useState('');

   // 💡 2. 실제 검색 버튼을 눌렀을 때 적용될 최종 검색 상태값
   const [searchId, setSearchId] = useState('');
   const [searchName, setSearchName] = useState('');
   const [searchOrg, setSearchOrg] = useState('');

   const [currentPage, setCurrentPage] = useState(1);
   const [totalPages, setTotalPages] = useState(1);
   const [totalCount, setTotalCount] = useState(0);

   const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

   // 💡 3. 실제 필터링은 검색 상태값(searchId, searchName, searchOrg)을 기준으로 수행
   const filteredMembers = members.filter(m => {
      if (searchId && !m.id.toLowerCase().includes(searchId.toLowerCase())) return false;
      if (searchName && !m.name.includes(searchName)) return false;
      if (searchOrg && !m.organization.includes(searchOrg)) return false;
      return true;
   });

   // 💡 4. 검색 버튼 클릭 또는 엔터 키 입력 시 실행될 함수

   const fetchListData = useCallback(async (filters?: { id: string; name: string; organization: string }) => {
      setIsLoading(true);
      try {
         const token = localStorage.getItem('token');
         // 🚀 postList에 토큰과 함께 현재 입력된 필터 값을 파라미터로 넘깁니다.
         const result = await postList(token, filters);
         console.log('result', result);

         if (result.data) {
            setMembers(result.data.content || []);
            setTotalPages(result.data.totalPages || 1);
            setTotalCount(result.data.totalCount || 0);
         } else {
            setMembers(result || []);
         }
      } catch (error: any) {
         console.error(error);
         alert(error.message || '데이터 로딩 중 에러가 발생했습니다.');
      } finally {
         setIsLoading(false);
      }
   }, []);

   useEffect(() => {
      fetchListData();
   }, [fetchListData]);

   const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      setCurrentPage(1); // 검색 시 페이지 번호 초기화

      // 🚀 현재 인풋창에 담긴 값을 모아서 백엔드에 전송
      fetchListData({
         id: idInput.trim(),
         name: nameInput.trim(),
         organization: orgInput.trim(),
      });
   };

   if (isLoading) return <div className="p-6">회원 목록 로딩 중...</div>;

   return (
      <div className="flex flex-col gap-6 h-full">
         {/* Page Header */}
         <div>
            <h1 className="text-2xl font-bold">회원 관리</h1>
            <p className="text-muted-foreground text-sm">관리자 / 회원관리</p>
         </div>

         {/* Main Content - Responsive Layout */}
         <div className="flex-1 flex gap-4 min-h-0">
            {/* Member List */}
            <div
               className={cn(
                  'bg-card rounded-lg border border-border flex flex-col transition-all duration-300',
                  selectedMember ? 'w-[500px]' : 'flex-1',
               )}>
               {/* 💡 5. 검색창 필터를 form 태그로 감싸 엔터 키 검색 지원 */}
               <form onSubmit={handleSearch} className="flex items-center gap-2 p-4 border-b border-border">
                  <div className="relative">
                     <input
                        type="text"
                        placeholder="ID (메일)"
                        value={idInput}
                        onChange={e => setIdInput(e.target.value)}
                        className="w-40 px-3 py-1.5 border border-input rounded-md text-sm bg-background"
                     />
                  </div>
                  <div className="relative">
                     <input
                        type="text"
                        placeholder="성명"
                        value={nameInput}
                        onChange={e => setNameInput(e.target.value)}
                        className="w-32 px-3 py-1.5 border border-input rounded-md text-sm bg-background"
                     />
                  </div>
                  <div className="relative">
                     <input
                        type="text"
                        placeholder="소속기관"
                        value={orgInput}
                        onChange={e => setOrgInput(e.target.value)}
                        className="w-32 px-3 py-1.5 border border-input rounded-md text-sm bg-background"
                     />
                  </div>
                  <button
                     type="submit"
                     className="px-4 py-1.5 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors">
                     <Search className="size-4" />
                  </button>
               </form>

               {/* Table */}
               <div className="flex-1 overflow-auto">
                  <table className="w-full text-sm">
                     <thead className="bg-muted/50 sticky top-0">
                        <tr>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground">ID (메일)</th>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground">성명</th>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground">소속기관</th>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground">최종로그인일시</th>
                           <th className="px-4 py-3 text-left font-medium text-muted-foreground">최종스캔일시</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-border text-sm">
                        {/* 💡 변경 완료: 이제 클라이언트 필터링 배열(filteredMembers)을 지우고, 서버에서 받아온 members를 다이렉트로 매핑하여 뿌려줍니다. */}
                        {members.length > 0 ? (
                           members.map(m => (
                              <tr
                                 key={m.userSeq}
                                 onClick={() => setSelectedMember(m)}
                                 className="hover:bg-muted/50 cursor-pointer transition-colors">
                                 <td className="p-4 font-medium">{m.id}</td>
                                 <td className="p-4">{m.name === 'string' ? '-' : m.name}</td>
                                 <td className="p-4">{m.organization}</td>
                                 <td className="p-4 text-muted-foreground">
                                    {m.lastLoginAt ? new Date(m.lastLoginAt).toLocaleString() : '기록 없음'}
                                 </td>
                                 <td className="p-4 text-muted-foreground">
                                    {m.lastScanAt ? new Date(m.lastScanAt).toLocaleString() : '기록 없음'}
                                 </td>
                              </tr>
                           ))
                        ) : (
                           <tr>
                              <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                 조회된 회원이 없습니다.
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>

               {/* Pagination */}
               <div className="flex items-center justify-between p-4 border-t border-border bg-card flex-shrink-0 text-sm select-none">
                  <span className="text-muted-foreground font-medium">
                     페이지 {currentPage} / {totalPages} (전체 {totalCount}건)
                  </span>

                  <div className="flex items-center gap-1">
                     <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        className="px-2.5 py-1 border border-border rounded text-xs bg-background hover:bg-muted disabled:opacity-30 transition-colors">
                        이전
                     </button>

                     {pageNumbers.map(pageNum => (
                        <button
                           key={pageNum}
                           onClick={() => setCurrentPage(pageNum)}
                           className={cn(
                              'px-3 py-1 border rounded font-medium transition-all min-w-[32px]',
                              currentPage === pageNum
                                 ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                                 : 'border-border bg-background text-foreground hover:bg-muted',
                           )}>
                           {pageNum}
                        </button>
                     ))}

                     <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        className="px-2.5 py-1 border border-border rounded text-xs bg-background hover:bg-muted disabled:opacity-30 transition-colors">
                        다음
                     </button>
                  </div>
               </div>
            </div>

            {/* Member Detail */}
            {selectedMember && (
               <div className="flex-1 bg-card rounded-lg border border-border flex flex-col overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                     <div className="flex items-center gap-3">
                        <button
                           onClick={() => setSelectedMember(null)}
                           className="p-1 hover:bg-muted rounded md:hidden">
                           <ChevronLeft className="size-5" />
                        </button>
                        <div>
                           <div className="flex items-center gap-2 mb-1">
                              <span
                                 className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadge(selectedMember.status)}`}>
                                 {selectedMember.status}
                              </span>
                              <span className="text-sm text-muted-foreground">{selectedMember.role}</span>
                           </div>
                           <h2 className="text-lg font-semibold">{selectedMember.name}</h2>
                        </div>
                     </div>
                     <button
                        onClick={() => setSelectedMember(null)}
                        className="p-2 hover:bg-muted rounded-md transition-colors">
                        <X className="size-5" />
                     </button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 overflow-auto p-6">
                     <div className="flex items-center gap-4 mb-6">
                        <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
                           {selectedMember.name.charAt(0)}
                        </div>
                        <div>
                           <h3 className="text-xl font-semibold">{selectedMember.name}</h3>
                           <p className="text-muted-foreground">{selectedMember.id}</p>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-muted/30 rounded-lg">
                           <p className="text-sm text-muted-foreground mb-1">소속기관</p>
                           <p className="font-medium">{selectedMember.organization}</p>
                        </div>
                        <div className="p-4 bg-muted/30 rounded-lg">
                           <p className="text-sm text-muted-foreground mb-1">상태</p>
                           <p className="font-medium">
                              <span
                                 className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadge(selectedMember.status)}`}>
                                 {selectedMember.status}
                              </span>
                           </p>
                        </div>
                     </div>

                     <h4 className="font-semibold mb-3">활동 현황</h4>
                     <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-muted/30 rounded-lg">
                           <p className="text-sm text-muted-foreground mb-1">최종 로그인</p>
                           <p className="font-medium">{selectedMember.lastLoginAt}</p>
                        </div>
                        <div className="p-4 bg-muted/30 rounded-lg">
                           <p className="text-sm text-muted-foreground mb-1">최종 스캔</p>
                           <p className="font-medium">{selectedMember.lastScanAt}</p>
                        </div>
                     </div>

                     <div className="flex gap-2">
                        <Link
                           href="/admin/scan-history"
                           className="flex-grow flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                           스캔 이력 보기
                        </Link>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
}
