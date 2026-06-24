export async function getDownload(token: string | null, fileSeq: number) {
   const response = await fetch(`/api/files/${fileSeq}/download`, {
      method: 'GET',
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

   if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || '첨부파일 다운로드에 실패했습니다.');
   }

   return response.blob();
}
