export interface NoticeItem {
   noticeSeq: number;
   title: string;
   authorId: string;
   content?: string; // 상세 조회 시 채워질 본문
   createdAt: string;
   views?: number;
   isImportant?: boolean;
   attachments: { filesSeq: number; fileName: string; fileUrl: string }[]; // 첨부파일 정보 배열
}

// 🚀 [API 1] 공지사항 목록 조회 (페이징 인자 동적 처리)
export async function postList(token: string | null, payload: any) {
   if (!token) throw new Error('로그인 정보가 만료되었습니다.');

   const res = await fetch('/api/notices/list', {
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

// 🚀 [API 2] 공지사항 단건 상세 조회 (콘텐츠를 가져오기 위함)
export async function postDetail(token: string | null, noticeSeq: number) {
   if (!token) throw new Error('로그인 정보가 만료되었습니다.');

   // 회사 백엔드 스펙에 맞춰 주소를 변경하세요 (예: POST /api/notices/detail 혹은 GET 방식 등)
   const res = await fetch(`/api/notices/${noticeSeq}/detail`, {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
   });

   const result = await res.json();
   if (!res.ok || !result.success) throw new Error(result.message || '상세 내용을 불러오지 못했습니다.');
   return result.data; // 본문(content)이 포함된 단건 object 리턴 가정
}

// 🚀 [API 3] 공지사항 수정
export async function putNoticeId(
   token: string | null,
   noticeId: number,
   { title: editTitle, content: editContent }: { title: string; content: string },
   selectedFile: File[] | null,
) {
   // 1. URL 뒤에 붙을 Query String 생성
   const queryParams = new URLSearchParams({
      title: editTitle,
      content: editContent,
   }).toString();

   // 2. Body에 넣을 파일 FormData 생성
   const formData = new FormData();
   if (selectedFile) {
      selectedFile.forEach(file => formData.append('files', file));
   }

   try {
      // 명세 스펙대로 주소 완성: /api/notices/123?title=제목&content=내용
      const response = await fetch(`/api/notices/${noticeId}?${queryParams}`, {
         method: 'PUT', // 또는 백엔드가 지정한 메서드 (보통 수정은 PUT 또는 PATCH)
         headers: {
            Authorization: `Bearer ${token}`,
         },
         /* 주의: fetch에서 FormData를 보낼 때는 headers에 'Content-Type'을 직접 적지 않아야 브라우저가 알아서 경계선(Boundary)을 잘 설정합니다 */
         body: formData,
      });

      const result = await response.json();
      if (result.success) {
         console.log('수정 완료!');
      }
   } catch (error) {
      console.error(error);
   }
}

// 🚀 [API 4] 새 공지사항 등록
export async function postNotices(token: string | null, formData: FormData) {
   const response = await fetch('/api/notices', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`, // 토큰 규격에 맞게 설정
      },
      body: formData,
   });

   if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || '공지사항 수정에 실패했습니다.');
   }

   return response.json(); // 성공 응답 반환
}

// 🚀 [API 5] 공지사항 삭제
export async function postDelete(token: string | null, noticeId: number) {
   // Path Variable로 noticeId를 주소에 포함시킵니다.
   const response = await fetch(`/api/notices/${noticeId}/delete`, {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
   });

   if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || '공지사항 삭제에 실패했습니다.');
   }

   return response.json();
}

// 🚀 [API 6] 공지사항첨부파일 삭제
export async function postFileSeqDelete(token: string | null, noticeId: number, fileSeq: number) {
   // Path Variable로 noticeId를 주소에 포함시킵니다.
   const response = await fetch(`/api/notices/${noticeId}/attachments/${fileSeq}/delete`, {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
   });

   if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || '첨부파일 삭제에 실패했습니다.');
   }

   return response.json();
}
