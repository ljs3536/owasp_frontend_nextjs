'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { postAuthLogin } from '@/lib/auth';

export default function Login() {
   const router = useRouter();
   const [id, setId] = useState('');
   const [password, setPassword] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false); // 중복 클릭 방지용

   const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;

      setIsSubmitting(true);
      try {
         const response = await postAuthLogin(id, password);
         const loginData = response?.data;

         console.log('Login received data:', loginData);

         // 💡 1. 확실하게 로그인 성공 분기를 체크한 뒤 내부에만 이동 로직을 태웁니다.
         if (loginData && loginData.loginSuccess) {
            // 프론트 상태 관리용
            localStorage.setItem('token', loginData.jwtToken);
            localStorage.setItem('user', id);
            localStorage.setItem('role', loginData.role);

            // Next.js 미들웨어 라우팅 체크용 (보안 속성 추가)
            // 배포 환경이 HTTPS라면 '; Secure'를 뒤에 붙여주는 것이 좋습니다.
            document.cookie = `token=${loginData.jwtToken}; path=/; max-age=86400; SameSite=Lax;`;
            document.cookie = `role=${loginData.role}; path=/; max-age=86400; SameSite=Lax;`;

            alert('로그인에 성공했습니다.');
            if (loginData.role === 'ADMIN') {
               router.replace('/admin/dashboard');
            } else {
               router.replace('/dashboard');
            }
         } else {
            // 백엔드에서 200 OK를 주면서 내부 응답값으로 실패를 보냈을 경우 처리
            alert(loginData?.message || '로그인에 실패했습니다. 아이디 또는 비밀번호를 확인해주세요.');
         }
      } catch (error: any) {
         console.error('로그인 에러:', error);

         // 1. error 객체의 message나 error 자체를 문자열로 안전하게 받아옴
         let errorRawString = error.message || String(error);

         try {
            // 2. 만약 문자열이 "Error: {" 으로 시작한다면 앞부분을 잘라냄
            if (errorRawString.startsWith('Error: ')) {
               errorRawString = errorRawString.replace('Error: ', '').trim();
            }

            // 3. 순수 JSON 부분만 파싱
            const errorObj = JSON.parse(errorRawString);

            // 4. 💡 객체 통째로 alert를 띄우면 [object Object]로 나오므로 .message를 출력!
            alert(errorObj.message || '로그인 중 오류가 발생했습니다.');
         } catch (parseError) {
            // 만약 에러 메시지가 JSON 형식이 아닌 일반 문자열일 경우를 대비한 예외 처리(Fallback)
            alert(errorRawString || '로그인 중 오류가 발생했습니다.');
         }
      } finally {
         setIsSubmitting(false);
      }
   };
   return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
         <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-sm p-8">
            <div className="mb-8 text-center">
               <h1 className="text-3xl font-bold tracking-tight">로그인</h1>
               <p className="text-sm text-muted-foreground mt-2">이메일 인증 후 서비스를 이용할 수 있습니다.</p>
            </div>

            <form className="space-y-5" onSubmit={handleLogin}>
               {/* 이메일 */}
               <div>
                  <label className="block text-sm font-medium mb-2">
                     이메일 <span className="text-red-500">*</span>
                  </label>
                  <input
                     type="email"
                     placeholder="example@school.ac.kr"
                     className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     value={id}
                     onChange={e => setId(e.target.value)}
                     required
                  />
                  <p className="text-xs text-muted-foreground mt-2">교육기관 이메일 사용을 권장합니다.</p>
               </div>

               {/* 비밀번호 */}
               <div>
                  <label className="block text-sm font-medium mb-2">비밀번호</label>
                  <input
                     type="password"
                     placeholder="비밀번호 입력"
                     className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                     value={password}
                     onChange={e => setPassword(e.target.value)}
                     required
                  />
               </div>

               {/* 로그인 */}
               <button
                  type="submit"
                  className="w-full rounded-lg bg-black text-white px-4 py-3 text-sm font-semibold hover:opacity-90 transition">
                  로그인
               </button>
            </form>
            <div className="mt-4 text-center">
               <p className="text-sm text-muted-foreground">
                  아직 계정이 없으신가요?{' '}
                  <button
                     type="button"
                     onClick={() => router.push('/register')}
                     className="text-black font-semibold underline hover:opacity-80">
                     회원가입하기
                  </button>
               </p>
            </div>
         </div>
      </div>
   );
}
