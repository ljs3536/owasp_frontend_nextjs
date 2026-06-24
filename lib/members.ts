export interface MemberData {
   userSeq: number;
   id: string;
   name: string;
   status: string;
   organization: string;
   lastLoginAt: string | null;
   lastScanAt?: string | null;
}

export async function postUsageApplications(id: string, name: string, organization: string) {
   const res = await fetch('/api/members/usage-applications', {
      // 백엔드 리스트 엔드포인트
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
      },
      // 💡 백엔드 스펙에 맞게 검색 조건을 body에 실어 보냅니다.
      body: JSON.stringify({
         id: id || null,
         name: name || null,
         organization: organization || null,
      }),
   });

   const result = await res.json();
   if (!res.ok) throw new Error(result.message || '목록을 가져오지 못했습니다.');

   return result;
}

export async function postList(token: string | null, filters?: { id?: string; name?: string; organization?: string }) {
   if (!token) throw new Error('토큰이 없습니다.');
   console.log('ss', filters);
   const res = await fetch('/api/members/list', {
      // 백엔드 리스트 엔드포인트
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      // 💡 백엔드 스펙에 맞게 검색 조건을 body에 실어 보냅니다.
      body: JSON.stringify({
         id: filters?.id || null,
         name: filters?.name || null,
         organization: filters?.organization || null,
      }),
   });

   const result = await res.json();
   if (!res.ok) throw new Error(result.message || '목록을 가져오지 못했습니다.');

   return result;
}

export async function postDetail(storedUser: string | null, token: string | undefined) {
   if (!token) {
      console.error('백엔드로 보낼 토큰이 없습니다.');
      return null;
   }

   const res = await fetch('/api/members/detail', {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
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
