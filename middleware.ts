import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
   const token = request.cookies.get('token')?.value;
   const role = request.cookies.get('role')?.value;
   const { pathname } = request.nextUrl;

   // 🚧 [필수 예외 처리] 내부 파일, 이미지, 정적 자원, 백엔드 API 요청 제외
   if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/static') ||
      pathname.includes('.')
   ) {
      return NextResponse.next();
   }

   // [규칙 1] 토큰이 없는 경우 (비로그인)
   if (!token) {
      const publicPaths = ['/', '/login', '/register', '/admin/login'];
      if (publicPaths.includes(pathname)) {
         return NextResponse.next(); // 메인페이지('/') 및 로그인/회원가입은 자유롭게 접근 가능
      }

      // 비로그인 상태로 관리자 페이지 가려고 하면 관리자 로그인으로 이동
      if (pathname.startsWith('/admin')) {
         return NextResponse.redirect(new URL('/login', request.url));
      }
      // 그 외의 대시보드 등은 일반 로그인으로 이동
      return NextResponse.redirect(new URL('/login', request.url));
   }

   // [규칙 2 & 3] 토큰이 있는 경우 (로그인 완료)
   if (token) {
      // 이미 로그인했는데 로그인/회원가입 페이지로 접근 시 차단 및 리다이렉트
      if (pathname === '/login' || pathname === '/register' || pathname === '/admin/login') {
         return role === 'ADMIN'
            ? NextResponse.redirect(new URL('/admin/dashboard', request.url)) // Admin은 관리자 대시보드로
            : NextResponse.redirect(new URL('/dashboard', request.url)); // 일반 유저는 유저 대시보드로
      }

      // 로그인 상태에서 관리자 전용 경로(/admin) 권한 검사
      if (pathname.startsWith('/admin')) {
         if (role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/dashboard', request.url)); // 일반 유저가 넘보면 튕김
         }
      }
   }

   // 토큰이 있는 상태에서 메인('/')을 가거나 일반적인 페이지 이동은 무사통과!
   return NextResponse.next();
}

export const config = {
   matcher: ['/((?!_next/static|_next/image|favicon.ico|static|.*\\.(?:svg|png|jpg|jpeg|gif|ico|css|js)$).*)'],
};
