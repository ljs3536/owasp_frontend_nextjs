'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Building2, Clock3, Lock } from 'lucide-react';

interface UserData {
   id: string;
   name: string;
   organization: string;
   lastLoginAt: string;
}

async function postUpdate(
   userData: any,
   token: string | null,
   newOrganization: string,
   currentPassword: string,
   newPassword: string,
) {
   if (!token) throw new Error('토큰이 없습니다.');

   const userId = userData?.userId || localStorage.getItem('user');

   const res = await fetch('/api/members/update', {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      body: JSON.stringify({
         userId: userId,
         organization: newOrganization,
         password: currentPassword,
         newPassword: newPassword || null,
      }),
   });

   const result = await res.json();

   if (!res.ok || !result.success) {
      throw new Error(result.message || '정보 변경에 실패했습니다.');
   }

   return result;
}

async function postDetail(storedUser: string | null, token: string | null) {
   if (!storedUser || !token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const res = await fetch('/api/members/detail', {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`, // 토큰 앞뒤 공백 정제
      },
      body: JSON.stringify({
         userId: storedUser,
      }),
   });

   const result = await res.json();

   // 🚀 2. 실패했을 때 예외 처리
   if (!res.ok || !result.success) {
      throw new Error(result.message || '회원 정보를 불러오지 못했습니다.');
   }

   // 🚀 3. 파싱이 끝난 데이터를 그대로 안전하게 리턴합니다.
   return result;
}

export default function MyPage() {
   const [userData, setUserData] = useState<UserData | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   const [currentPassword, setCurrentPassword] = useState('');
   const [newPassword, setNewPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [newOrganization, setNewOrganization] = useState('');

   // 1. 회원 정보 조회 (Authorization 헤더 추가)
   useEffect(() => {
      const fetchUserData = async () => {
         try {
            const storedUser = localStorage.getItem('user');
            const token = localStorage.getItem('token'); // 🚀 토큰 꺼내기

            if (!storedUser || !token) {
               alert('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
               return;
            }

            const result = await postDetail(storedUser, token);
            console.log('백엔드 응답 결과:', result);

            setUserData(result.data);
            setNewOrganization(result.data?.organization || '');
         } catch (error: any) {
            console.error(error);
            alert(error.message || '데이터 로딩 중 에러가 발생했습니다.');
         } finally {
            setIsLoading(false);
         }
      };

      fetchUserData();
   }, []);

   // 소속기관 변경 API 연동
   const handleChangeOrganization = async (e: React.FormEvent) => {
      e.preventDefault();

      // 1. 필수 값 체크 (현재 비밀번호)
      if (!currentPassword.trim()) {
         alert('현재 비밀번호를 입력해 주세요.');
         return;
      }

      if (!newPassword.trim()) {
         alert('새 비밀번호를 입력해 주세요.');
         return;
      }

      if (!confirmPassword.trim()) {
         alert('새 비밀번호 확인을 입력해 주세요.');
         return;
      }

      // 2. 새 비밀번호 변경 희망 시 검증 (옵션 로직)
      // 새 비밀번호나 확인 칸 중 하나라도 입력했다면 검증을 수행합니다.
      if (newPassword || confirmPassword) {
         if (newPassword !== confirmPassword) {
            alert('새 비밀번호와 새 비밀번호 확인이 일치하지 않습니다.');
            return;
         }

         if (newPassword.length < 8) {
            // 백엔드 최소 규격에 맞게 조정하세요
            alert('새 비밀번호는 최소 8자리 이상이어야 합니다.');
            return;
         }
      }

      // 3. 로딩 상태 시작 및 토큰 수집
      setIsSubmitting(true);
      try {
         const token = localStorage.getItem('token');
         if (!token) {
            alert('로그인 세션이 만료되었습니다. 다시 로그인해 주세요.');
            return;
         }

         const result = await postUpdate(userData, token, newOrganization, currentPassword, newPassword);

         alert('회원 정보가 성공적으로 변경되었습니다.');

         // 성공 후 비밀번호 인풋창 초기화
         setCurrentPassword('');
         setNewPassword('');
         setConfirmPassword('');

         // 최신 데이터를 다시 화면에 반영 (userData 상태 갱신)
         setUserData(prev => {
            if (!prev) return null;
            return {
               ...prev,
               organization: newOrganization, // 인풋창에 입력했던 최신 소속기관 값 적용
            };
         });
      } catch (error: any) {
         console.error(error);
         alert(error.message || '서버 통신 중 에러가 발생했습니다.');
      } finally {
         setIsSubmitting(false);
      }
   };

   if (isLoading) {
      return (
         <div className="flex min-h-screen items-center justify-center bg-background">
            <p className="text-sm text-muted-foreground animate-pulse">회원 정보를 불러오는 중입니다...</p>
         </div>
      );
   }

   if (!userData) {
      return (
         <div className="flex min-h-screen items-center justify-center bg-background">
            <p className="text-sm text-red-500">회원 정보를 찾을 수 없습니다.</p>
         </div>
      );
   }

   const formattedLastLogin = userData.lastLoginAt
      ? userData.lastLoginAt.replace('T', ' ').substring(0, 19)
      : '기록 없음';

   return (
      <div className="min-h-screen bg-background p-6">
         <div className="mx-auto max-w-4xl space-y-6">
            <div>
               <h1 className="text-3xl font-bold tracking-tight">마이페이지</h1>
               <p className="mt-2 text-sm text-muted-foreground">내 계정 정보와 비밀번호를 관리할 수 있습니다.</p>
            </div>

            <div className="grid gap-6 ">
               <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2">
                  <h2 className="mb-6 text-lg font-semibold">내 프로필</h2>
                  <div className="space-y-5">
                     <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                        <User className="size-5 text-muted-foreground" />
                        <div>
                           <p className="text-sm text-muted-foreground">이름</p>
                           <p className="font-medium">{userData.name}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                        <Mail className="size-5 text-muted-foreground" />
                        <div>
                           <p className="text-sm text-muted-foreground">이메일(아이디)</p>
                           <p className="font-medium">{userData.id}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                        <Building2 className="size-5 text-muted-foreground" />
                        <div>
                           <p className="text-sm text-muted-foreground">소속기관</p>
                           <p className="font-medium">{userData.organization || '지정되지 않음'}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                        <Clock3 className="size-5 text-muted-foreground" />
                        <div>
                           <p className="text-sm text-muted-foreground">최근 로그인</p>
                           <p className="font-medium">{formattedLastLogin}</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* 소속기관 변경 */}
            <div className="rounded-2xl border border-border bg-card p-6">
               <div className="mb-6 flex items-center gap-2">
                  <Building2 className="size-5" />
                  <h2 className="text-lg font-semibold">회원정보 변경</h2>
               </div>
               <form onSubmit={handleChangeOrganization} className="space-y-5 max-w-xl">
                  <div>
                     <label className="mb-2 block text-sm font-medium">
                        소속기관 <span className="text-red-500">*</span>
                     </label>
                     <input
                        type="text"
                        // 🚀 언제든 변경 가능한 상태값(newOrganization) 바인딩
                        value={newOrganization}
                        onChange={e => setNewOrganization(e.target.value)}
                        placeholder="소속기관 입력"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     />
                  </div>
                  <div>
                     <label className="mb-2 block text-sm font-medium">
                        현재 비밀번호 <span className="text-red-500">*</span>
                     </label>
                     <input
                        type="password"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        placeholder="현재 비밀번호 입력"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     />
                  </div>
                  <div>
                     <label className="mb-2 block text-sm font-medium">새 비밀번호</label>
                     <input
                        type="password"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder="변경할 새 비밀번호 입력"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     />
                  </div>
                  <div>
                     <label className="mb-2 block text-sm font-medium">새 비밀번호 확인</label>
                     <input
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="새 비밀번호 다시 입력"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     />
                  </div>
                  <button
                     type="submit"
                     disabled={isSubmitting}
                     className="rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50W">
                     {isSubmitting ? '변경 중...' : '회원정보 변경'}
                  </button>
               </form>
            </div>
         </div>
      </div>
   );
}
