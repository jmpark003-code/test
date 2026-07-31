export async function callGeminiApi(params: {
  action: string;
  prompt: string;
  systemInstruction?: string;
  isJson?: boolean;
  responseSchema?: any;
}): Promise<string> {
  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `서버 오류가 발생했습니다 (${response.status})`);
    }

    return data.result;
  } catch (err: any) {
    console.error("callGeminiApi error:", err);
    throw new Error(
      err.message || "AI 도움 서비스를 불러오지 못했습니다. 네트워크 연결을 확인하고 다시 시도해 주세요."
    );
  }
}
