// types/analysis.ts (선택: 타입 정의를 따로 분리하면 더 좋습니다)
export interface LlmRequest {
   seq: number;
   vulnerabilityType: string;
   cweId: string;
   severity: string;
   filePath: string;
   lineNumber: number; // 💡 기존의 '0' 타입을 정식 'number' 타입으로 수정했습니다.
   codeSnippet: string;
   framework: string;
   language: string;
}

// api/analysis.ts
export async function postLlmExplain(token: string | null, params: LlmRequest) {
   if (!token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const res = await fetch(`/api/analysis/llm-explain`, {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      // 💡 params 객체를 그대로 직렬화해서 보냅니다.
      body: JSON.stringify(params),
   });

   const result = await res.json();

   // 백엔드 응답 규격 포맷(success 여부 등)에 맞춰 검증
   if (!res.ok || !result.success) {
      throw new Error(result.message || 'LLM 설명을 가져오지 못했습니다.');
   }

   return result;
}

export async function postLlmFix(token: string | null, params: LlmRequest) {
   if (!token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const res = await fetch(`/api/analysis/llm-fix`, {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      // 💡 params 객체를 그대로 직렬화해서 보냅니다.
      body: JSON.stringify(params),
   });

   const result = await res.json();

   // 백엔드 응답 규격 포맷(success 여부 등)에 맞춰 검증
   if (!res.ok || !result.success) {
      throw new Error(result.message || 'LLM 설명을 가져오지 못했습니다.');
   }

   return result;
}

export async function postAiExplanation(token: string | null, params: LlmRequest) {
   if (!token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const res = await fetch(`/api/analysis/ai-explanation`, {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      // 💡 params 객체를 그대로 직렬화해서 보냅니다.
      body: JSON.stringify(params),
   });

   const result = await res.json();

   // 백엔드 응답 규격 포맷(success 여부 등)에 맞춰 검증
   if (!res.ok || !result.success) {
      throw new Error(result.message || 'LLM 설명을 가져오지 못했습니다.');
   }

   return result;
}

export async function postFixSuggestions(token: string | null, params: LlmRequest) {
   if (!token) {
      throw new Error('로그인 정보가 만료되었습니다. 다시 로그인해 주세요.');
   }

   const res = await fetch(`/api/analysis/fix-suggestions`, {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${token.trim()}`,
      },
      // 💡 params 객체를 그대로 직렬화해서 보냅니다.
      body: JSON.stringify(params),
   });

   const result = await res.json();

   // 백엔드 응답 규격 포맷(success 여부 등)에 맞춰 검증
   if (!res.ok || !result.success) {
      throw new Error(result.message || 'LLM 설명을 가져오지 못했습니다.');
   }

   return result;
}
