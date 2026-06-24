'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { postAuthLogin } from '@/lib/auth'; // 로그인 API
import * as api from '@/lib/api'; // 회원가입 및 비밀번호 재설정 API

interface AuthModalProps {
   isOpen: boolean;
   onClose: () => void;
   defaultTab?: 'login' | 'register';
}

type AuthTab = 'login' | 'register' | 'forgot-password';

const INITIAL_FORM = {
   email: '',
   password: '',
   name: '',
   company: '',
   confirmPassword: '',
};

export default function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
   const router = useRouter();
   const [tab, setTab] = useState<AuthTab>(defaultTab);
   const [formData, setFormData] = useState(INITIAL_FORM);
   const [error, setError] = useState('');
   const [success, setSuccess] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false);

   // 모달이 열리거나 defaultTab이 바뀔 때 초기화
   useEffect(() => {
      if (!isOpen) return;
      setTab(defaultTab);
      setFormData(INITIAL_FORM);
      setError('');
      setSuccess('');
      setIsSubmitting(false);
   }, [defaultTab, isOpen]);

   if (!isOpen) return null;

   const resetForm = () => {
      setFormData(INITIAL_FORM);
      setError('');
      setSuccess('');
      setIsSubmitting(false);
   };

   const handleTabChange = (newTab: AuthTab) => {
      setTab(newTab);
      resetForm();
   };

   // 통합 Submit 핸들러
   const handleSubmit = async (event: React.FormEvent) => {
      event.preventDefault();
      if (isSubmitting) return;

      setError('');
      setSuccess('');
      setIsSubmitting(true);

      try {
         // 1. 비밀번호 재설정 탭 처리
         if (tab === 'forgot-password') {
            await api.forgotPassword(formData.email);
            setSuccess('비밀번호 재설정 링크를 이메일로 보냈습니다. 메일함을 확인해 주세요.');
            setIsSubmitting(false);
            return;
         }

         // 2. 회원가입 탭 처리
         if (tab === 'register') {
            if (formData.password !== formData.confirmPassword) {
               setError('비밀번호가 서로 일치하지 않습니다.');
               setIsSubmitting(false);
               return;
            }
            if (formData.password.length < 8) {
               setError('비밀번호는 8자 이상이어야 합니다.');
               setIsSubmitting(false);
               return;
            }

            // 회원가입 API 호출 (프로젝트 환경에 맞춰 api.register가 정의되어 있어야 합니다)
            const regResult = await api.register({
               email: formData.email,
               password: formData.password,
               name: formData.name,
               company: formData.company || undefined,
            });

            if (regResult.success) {
               alert('회원가입에 성공했습니다! 로그인해 주세요.');
               handleTabChange('login');
            } else {
               setError(regResult.error || '회원가입에 실패했습니다.');
            }
            setIsSubmitting(false);
            return;
         }

         // 3. 로그인 탭 처리 (두 번째 코드의 비즈니스 로직 적용)
         const response = await postAuthLogin(formData.email, formData.password);
         const loginData = response?.data;

         console.log('Login received data:', loginData);

         if (loginData && loginData.loginSuccess) {
            // 프론트 상태 관리용 저장
            localStorage.setItem('token', loginData.jwtToken);
            localStorage.setItem('user', formData.email);

            // Next.js 미들웨어 라우팅 체크용 쿠키 설정
            // 💡 배포 환경이 HTTPS라면 뒤에 '; Secure'를 추가하는 것을 권장합니다.
            document.cookie = `token=${loginData.jwtToken}; path=/; max-age=86400; SameSite=Lax;`;
            document.cookie = `role=${loginData.role}; path=/; max-age=86400; SameSite=Lax;`;

            alert('로그인에 성공했습니다.');
            onClose();
            router.replace('/dashboard');
         } else {
            setError(loginData?.message || '로그인에 실패했습니다. 아이디 또는 비밀번호를 확인해주세요.');
         }
      } catch (submitError: any) {
         console.error(`${tab} 통신 에러:`, submitError);

         // 두 번째 코드의 에러 메시지 파싱 방식 적용
         const serverMessage =
            submitError.response?.data?.message ||
            submitError.data?.message ||
            submitError.message ||
            '서버와 통신 중 에러가 발생했습니다.';

         setError(serverMessage);
      } finally {
         setIsSubmitting(false);
      }
   };

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center" data-testid="auth-modal">
         {/* 배경 레이어 (바깥 클릭 시 닫힘) */}
         <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

         {/* 모달 본체 */}
         <div className="relative mx-4 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800">
            {/* 닫기 버튼 */}
            <button
               type="button"
               onClick={onClose}
               data-testid="auth-close-button"
               className="absolute right-4 top-4 p-2 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-200"
               aria-label="닫기">
               <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
               </svg>
            </button>

            {/* 상단 탭 / 헤더 구역 */}
            {tab === 'forgot-password' ? (
               <div className="border-b border-slate-200 px-6 pb-4 pt-6 dark:border-slate-700">
                  <button
                     type="button"
                     onClick={() => handleTabChange('login')}
                     data-testid="forgot-back-button"
                     className="mb-2 flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
                     <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                     </svg>
                     로그인으로 돌아가기
                  </button>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">비밀번호 재설정</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                     가입한 이메일 주소를 입력하면 비밀번호 재설정 링크를 보냅니다.
                  </p>
               </div>
            ) : (
               <div className="flex border-b border-slate-200 dark:border-slate-700">
                  <button
                     type="button"
                     onClick={() => handleTabChange('login')}
                     data-testid="auth-tab-login"
                     className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                        tab === 'login'
                           ? 'border-b-2 border-brand-600 text-brand-600'
                           : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                     }`}>
                     로그인
                  </button>
                  <button
                     type="button"
                     onClick={() => handleTabChange('register')}
                     data-testid="auth-tab-register"
                     className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                        tab === 'register'
                           ? 'border-b-2 border-brand-600 text-brand-600'
                           : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                     }`}>
                     회원가입
                  </button>
               </div>
            )}

            {/* 메인 폼 구역 */}
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
               {/* 에러 메시지 알림 박스 */}
               {error && (
                  <div
                     data-testid="auth-error-message"
                     className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
                     {error}
                  </div>
               )}

               {/* 성공 메시지 알림 박스 */}
               {success && (
                  <div
                     data-testid="auth-success-message"
                     className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-600 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400">
                     {success}
                  </div>
               )}

               {/* 비밀번호 재설정 진행 중인 화면 */}
               {tab === 'forgot-password' && !success && (
                  <>
                     <InputField
                        label="이메일 *"
                        testId="forgot-email-input"
                        type="email"
                        value={formData.email}
                        placeholder="email@company.com"
                        onChange={value => setFormData(prev => ({ ...prev, email: value }))}
                     />
                     <SubmitButton disabled={isSubmitting}>
                        {isSubmitting ? '처리 중..' : '재설정 링크 보내기'}
                     </SubmitButton>
                  </>
               )}

               {/* 비밀번호 재설정 완료 화면 */}
               {tab === 'forgot-password' && success && (
                  <button
                     type="button"
                     onClick={() => handleTabChange('login')}
                     data-testid="forgot-success-back-button"
                     className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white transition-all hover:bg-brand-700">
                     로그인으로 돌아가기
                  </button>
               )}

               {/* 로그인 혹은 회원가입 입력 필드 */}
               {tab !== 'forgot-password' && (
                  <>
                     {tab === 'register' && (
                        <>
                           <InputField
                              label="이름 *"
                              testId="register-name-input"
                              value={formData.name}
                              placeholder="홍길동"
                              onChange={value => setFormData(prev => ({ ...prev, name: value }))}
                           />
                           <InputField
                              label="회사명"
                              testId="register-company-input"
                              value={formData.company}
                              placeholder="회사명(선택)"
                              onChange={value => setFormData(prev => ({ ...prev, company: value }))}
                           />
                        </>
                     )}

                     <InputField
                        label="이메일 *"
                        testId={tab === 'register' ? 'register-email-input' : 'login-email-input'}
                        type="email"
                        value={formData.email}
                        placeholder="example@school.ac.kr"
                        onChange={value => setFormData(prev => ({ ...prev, email: value }))}
                     />
                     {tab === 'login' && (
                        <p className="text-xs text-slate-400 -mt-2">교육기관 이메일 사용을 권장합니다.</p>
                     )}

                     <InputField
                        label="비밀번호 *"
                        testId={tab === 'register' ? 'register-password-input' : 'login-password-input'}
                        type="password"
                        value={formData.password}
                        placeholder={tab === 'register' ? '8자 이상' : '비밀번호 입력'}
                        onChange={value => setFormData(prev => ({ ...prev, password: value }))}
                     />

                     {tab === 'register' && (
                        <InputField
                           label="비밀번호 확인 *"
                           testId="register-confirm-password-input"
                           type="password"
                           value={formData.confirmPassword}
                           placeholder="비밀번호 다시 입력"
                           onChange={value => setFormData(prev => ({ ...prev, confirmPassword: value }))}
                        />
                     )}

                     <SubmitButton
                        disabled={isSubmitting}
                        testId={tab === 'register' ? 'register-submit-button' : 'login-submit-button'}>
                        {isSubmitting ? '처리 중..' : tab === 'register' ? '무료 체험 시작' : '로그인'}
                     </SubmitButton>

                     {tab === 'register' && (
                        <p className="text-center text-xs text-slate-500">
                           가입하면{' '}
                           <a href="/terms" className="text-brand-600 hover:underline">
                              이용약관
                           </a>{' '}
                           및{' '}
                           <a href="/privacy" className="text-brand-600 hover:underline">
                              개인정보처리방침
                           </a>
                           에 동의하게 됩니다.
                        </p>
                     )}
                  </>
               )}
            </form>
         </div>
      </div>
   );
}

// --- 하위 컴포넌트들 (InputField, SubmitButton, SocialButton)은 동일 ---
function InputField({
   label,
   testId,
   value,
   onChange,
   placeholder,
   type = 'text',
}: {
   label: string;
   testId: string;
   value: string;
   onChange: (value: string) => void;
   placeholder: string;
   type?: string;
}) {
   return (
      <div>
         <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
         <input
            data-testid={testId}
            type={type}
            required
            value={value}
            onChange={event => onChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 transition-all focus:border-transparent focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            placeholder={placeholder}
         />
      </div>
   );
}

function SubmitButton({
   children,
   disabled,
   testId = 'auth-submit-button',
}: {
   children: React.ReactNode;
   disabled: boolean;
   testId?: string;
}) {
   return (
      <button
         type="submit"
         disabled={disabled}
         data-testid={testId}
         className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 font-semibold text-white transition-all hover:bg-brand-700 disabled:bg-brand-600/50">
         {children}
      </button>
   );
}

function SocialButton({ label }: { label: string }) {
   return (
      <button
         type="button"
         className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-2.5 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-700/50">
         <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      </button>
   );
}
