export async function postVulnerabilitiesDetail(token: string | null, scanId: string, vulnerabilityId: string) {
   if (!token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const res = await fetch(`/api/vulnerabilities/detail`, {
      // 실제 백엔드 엔드포인트 주소로 변경하세요
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      body: JSON.stringify({ scanId, vulnerabilityId }),
   });

   const result = await res.json();
   if (!res.ok || !result.success) throw new Error(result.message || '문의 내용을 불러오지 못했습니다.');
   return result;
}
