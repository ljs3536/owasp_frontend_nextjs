export async function postSbomReport(token: string | null, sbomId: string) {
   const res = await fetch('/api/sbom/report', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
         sbomId,
      }),
   });

   if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || '리포트 파일을 가져오는데 실패했습니다.');
   }

   // 🌟 2. 핵심: res.json() 대신 반드시 res.blob()으로 파일 데이터를 그대로 받아와야 합니다!
   return res.blob();
}

export async function postSbomDetail(token: string | null, sbomId: string) {
   const res = await fetch('/api/sbom/detail', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
         sbomId,
      }),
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
