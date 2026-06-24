export async function postInquiry({
   token,
   vulnerability_id = null, // 기본값 설정
   scan_id = null, // 기본값 설정
   title,
   content,
   files = [], // 기본값 설정
}: {
   token: string | null;
   vulnerability_id?: string | null;
   scan_id?: string | null;
   title: string;
   content: string;
   files?: File[];
}) {
   if (!token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const formData = new FormData();

   // 💡 수정된 조건문: 두 값이 모두 string 타입으로 존재할 때만 append 하도록 방어
   if (scan_id && vulnerability_id) {
      formData.append('vulnerability_id', vulnerability_id);
      formData.append('scan_id', scan_id);
   }

   formData.append('title', title);
   formData.append('content', content);

   files.forEach(file => {
      formData.append('files', file);
   });

   const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token.trim()}`,
      },
      body: formData,
   });

   const result = await res.json();

   if (!res.ok || !result.success) {
      throw new Error(result.message || '문의 등록에 실패했습니다.');
   }

   return result;
}
export async function postList(token: string | null, payload: any) {
   if (!token) throw new Error('로그인 정보가 만료되었습니다.');

   const res = await fetch('/api/inquiries/list', {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      body: JSON.stringify(payload),
   });

   const result = await res.json();
   if (!res.ok || !result.success) throw new Error(result.message || '목록을 불러오지 못했습니다.');
   return result;
}

export async function postDetail(token: string | null, inquirySeq: number) {
   if (!token) throw new Error('로그인 정보가 만료되었습니다.');

   const res = await fetch(`/api/inquiries/${inquirySeq}/detail`, {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
   });

   const result = await res.json();
   if (!res.ok || !result.success) throw new Error(result.message || '문의 내용을 불러오지 못했습니다.');
   return result;
}

export const postDelete = async (token: string | null, inquiryId: number) => {
   try {
      console.log('API postDelete 호출 - inquiryId:', inquiryId);
      const response = await fetch(`/api/inquiries/${inquiryId}/delete`, {
         method: 'POST',
         headers: {
            Authorization: `Bearer ${token}`,
         },
      });

      if (!response.ok) throw new Error('문의 삭제 실패');
      return true;
   } catch (error) {
      console.error('API postDelete Error:', error);
      throw error;
   }
};

export const postAnswer = async (token: string | null, inquiryId: number, answerContent: string) => {
   try {
      console.log('API postAnswer 호출 - inquiryId:', inquiryId, 'answerContent:', answerContent);
      const response = await fetch(`/api/inquiries/${inquiryId}/answer`, {
         method: 'POST',
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
         },
         body: JSON.stringify({ answerContent: answerContent }),
      });

      if (!response.ok) throw new Error('문의 답변 실패');
      return true;
   } catch (error) {
      console.error('API postAnswer Error:', error);
      throw error;
   }
};
