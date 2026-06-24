import { NextResponse, type NextRequest } from 'next/server';
export async function getDashboard(request: NextRequest) {
   const token = request.cookies.get('token')?.value;
   // 코드가 실행되면 VS Code나 터미널 창에 이 로그가 정확히 찍힙니다!
   console.log('====================================');
   console.log('Fetching dashboard with token:', token);
   console.log('====================================');

   // 만약 토큰이 없다면 에러 처리나 리다이렉트
   if (!token) {
      throw new Error('토큰이 존재하지 않습니다.');
   }
   const res = await fetch('/api/dashboard', {
      method: 'GET',
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

   console.log('status:', res.status);
   console.log('statusText:', res.statusText);

   if (!res.ok) {
      const errorText = await res.text();

      console.error(errorText);

      throw new Error(errorText);
   }

   return res.json();
}
