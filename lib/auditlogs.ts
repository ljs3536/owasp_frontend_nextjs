export async function postList(token: string | null, payload: any) {
  if (!token) throw new Error("로그인 정보가 만료되었습니다.");

  const res = await fetch("/api/auditlog/list", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token.trim()}`,
    },
    body: JSON.stringify(payload),
  });

  const result = await res.json();
  if (!res.ok || !result.success)
    throw new Error(result.message || "목록을 불러오지 못했습니다.");
  return result;
}

export async function postDetail(token: string | null, auditSeq: number) {
  if (!token) throw new Error("로그인 정보가 만료되었습니다.");

  const res = await fetch(`/api/auditlog/${auditSeq}/detail`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token.trim()}`,
    },
  });

  const result = await res.json();
  if (!res.ok || !result.success)
    throw new Error(result.message || "감사 내용을 불러오지 못했습니다.");
  return result;
}
