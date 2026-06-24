import { Languages } from 'lucide-react';

export async function postRunUpload(
   token: string | null,
   files: FormDataEntryValue[],
   llm_advisory: boolean,
   generate_sbom: boolean,
   profile: string,
) {
   // 1️⃣ 진짜 멀티파트 데이터(FormData) 객체 하나만 생성합니다.
   const formData = new FormData();

   // 2️⃣ 파일 배열 추가 (백엔드 스펙 'files' 키 이름에 맞춰 하나씩 매핑)
   if (files && files.length > 0) {
      files.forEach(file => {
         formData.append('files', file);
      });
   }

   // 3️⃣ 💡 나머지 일반 옵션 데이터들도 전부 FormData에 append로 추가합니다.
   // FormData는 텍스트(문자열) 기반으로 전송되므로 boolean 값은 String()으로 변환해 줍니다.
   formData.append('llm_advisory', String(llm_advisory));
   formData.append('generate_sbom', String(generate_sbom));
   formData.append('profile', profile);

   // 4️⃣ URL 패스 뒤에 아무것도 붙이지 않고 깔끔하게 요청을 보냅니다.
   const res = await fetch('/api/scans/run-upload', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         // ⚠️ 중요: Content-Type은 절대 적지 마세요. 브라우저가 알아서 처리합니다.
      },
      body: formData, // 💡 JSON.stringify 없이 formData 객체 자체를 바로 전달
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

export async function postRunCode(
   token: string | null,
   code: string,
   filename: string,
   profile: string,
   language: string,
) {
   const res = await fetch('/api/scans/run-code', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
         code,
         filename,
         profile,
         language,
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

export async function postSummary(token: string | null) {
   const res = await fetch('/api/scans/summary', {
      method: 'POST',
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

export async function postReport(token: string | null, scanId: string, format: string) {
   const res = await fetch('/api/scans/report', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
         scanId,
         format,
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

export async function postScanDetail(token: string | null, scanId: string, vulnerabilityOutputCount: number) {
   const res = await fetch('/api/scans/detail', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
         scanId,
         vulnerabilityOutputCount,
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

export async function postScanList(token: string | null, payload: any) {
   console.log('payload', payload);
   const res = await fetch('/api/scans/list', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
   });

   console.log('status:', res.status);

   if (!res.ok) {
      const errorText = await res.text();
      console.error(errorText);
      throw new Error(errorText);
   }

   return res.json();
}

export async function postScanStatistics(token: string | null) {
   const res = await fetch('/api/scans/statistics', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
      },
   });

   console.log('status:', res.status);

   if (!res.ok) {
      const errorText = await res.text();
      console.error(errorText);
      throw new Error(errorText);
   }

   return res.json();
}
