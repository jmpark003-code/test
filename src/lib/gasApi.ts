import { GasSettings } from "../types";

const LOCAL_STORAGE_KEY = "elementary_app_gas_settings";

export function getGasSettings(): GasSettings {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Failed to load GAS settings from localStorage", e);
  }
  return {
    webAppUrl: "",
    className: "5학년 1반",
    teacherName: "담임 선생님",
  };
}

export function saveGasSettings(settings: GasSettings): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error("Failed to save GAS settings to localStorage", e);
  }
}

export async function sendToGAS(
  activityType: string,
  payload: Record<string, any>
): Promise<{ success: boolean; message: string }> {
  const settings = getGasSettings();
  if (!settings.webAppUrl || !settings.webAppUrl.trim()) {
    return {
      success: false,
      message: "구글 시트 연동 URL이 등록되지 않았습니다. 상단 '교사 설정'에서 URL을 입력해 주세요.",
    };
  }

  try {
    const postData = {
      activityType,
      className: settings.className,
      timestamp: new Date().toLocaleString("ko-KR"),
      ...payload,
    };

    // Use text/plain header to avoid CORS preflight options issues with Google Apps Script
    await fetch(settings.webAppUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(postData),
    });

    return {
      success: true,
      message: "구글 시트에 성공적으로 기록되었습니다! 🎉",
    };
  } catch (err: any) {
    console.error("GAS send error:", err);
    return {
      success: false,
      message: `구글 시트 전송 중 오류 발생: ${err.message || "네트워크 상태를 확인하세요."}`,
    };
  }
}
