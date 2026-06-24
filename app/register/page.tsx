'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { postUsageApplications } from '@/lib/members';

export default function AuthPage() {
   const router = useRouter();

   const [id, setId] = useState('');
   const [organization, setOrganization] = useState('');
   const [name, setName] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false);

   const handleSignup = async (e: React.FormEvent) => {
      e.preventDefault();

      try {
         setIsSubmitting(true);

         const res = await postUsageApplications(id, organization, name);
         if (!res.ok) {
            const errorText = await res.text();
            throw new Error(errorText);
         }

         await res.json();

         alert('이메일에서 임시 비밀번호를 확인해주세요.');
         router.push('/login');
      } catch (error: any) {
         const errorString = error.message || error.toString();
         try {
            const cleanObj = JSON.parse(errorString);
            console.log(cleanObj.message);
            alert(cleanObj.message);
         } catch (e) {
            const match = errorString.match(/"message"\s*:\s*"([^"]+)"/);
            if (match && match[1]) {
               console.log(match[1]);
               alert(match[1]);
            } else {
               console.log(errorString);
               alert(errorString);
            }
         }
      } finally {
         setIsSubmitting(false);
      }
   };
   return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
         <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-sm p-8">
            <div className="mb-8 text-center">
               <h1 className="text-3xl font-bold tracking-tight">회원가입</h1>
               <p className="text-sm text-muted-foreground mt-2">이메일 인증 후 서비스를 이용할 수 있습니다.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSignup}>
               <div>
                  <label className="block text-sm font-medium mb-2">
                     이메일 <span className="text-red-500">*</span>
                  </label>

                  <input
                     type="id"
                     value={id}
                     onChange={e => setId(e.target.value)}
                     placeholder="example@school.ac.kr"
                     className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     required
                  />
               </div>

               <div>
                  <label className="block text-sm font-medium mb-2">
                     소속기관(교육기관) <span className="text-red-500">*</span>
                  </label>

                  <input
                     type="text"
                     value={organization}
                     onChange={e => setOrganization(e.target.value)}
                     placeholder="예: 한국대학교"
                     className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     required
                  />
               </div>

               <div>
                  <label className="block text-sm font-medium mb-2">
                     성명 <span className="text-red-500">*</span>
                  </label>

                  <input
                     type="text"
                     value={name}
                     onChange={e => setName(e.target.value)}
                     placeholder="홍길동"
                     className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     required
                  />
               </div>
               {/* 인증번호 발송 */}
               <div className="space-y-3">
                  <button
                     type="submit"
                     disabled={isSubmitting}
                     className="w-full rounded-lg bg-black text-white px-4 py-3 text-sm font-semibold hover:opacity-90 transition disabled:opacity-50">
                     {isSubmitting ? '처리 중...' : '회원가입 완료'}
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
}
