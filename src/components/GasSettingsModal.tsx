import React, { useState, useEffect } from "react";
import { X, Settings, Check, ExternalLink, HelpCircle, FileSpreadsheet } from "lucide-react";
import { GasSettings } from "../types";
import { getGasSettings, saveGasSettings } from "../lib/gasApi";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess: (msg: string) => void;
}

export const GasSettingsModal: React.FC<Props> = ({ isOpen, onClose, onSaveSuccess }) => {
  const [settings, setSettings] = useState<GasSettings>({
    webAppUrl: "",
    className: "5학년 1반",
    teacherName: "김선생님",
  });
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(getGasSettings());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveGasSettings(settings);
    onSaveSuccess("구글 시트 연동 설정이 저장되었습니다!");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border-4 border-amber-200 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between border-b pb-3 mb-4">
          <div className="flex items-center gap-2 text-amber-800">
            <Settings className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-bold font-sans">교사 설정 & 구글 시트 연동</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">학급 명칭</label>
            <input
              type="text"
              value={settings.className}
              onChange={(e) => setSettings({ ...settings, className: e.target.value })}
              placeholder="예: 5학년 2반"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">담임 교사 성함</label>
            <input
              type="text"
              value={settings.teacherName}
              onChange={(e) => setSettings({ ...settings, teacherName: e.target.value })}
              placeholder="예: 홍길동 선생님"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-semibold text-gray-700">
                Google Apps Script Web App URL
              </label>
              <button
                type="button"
                onClick={() => setShowGuide(!showGuide)}
                className="text-xs text-amber-600 hover:underline flex items-center gap-1 font-medium"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showGuide ? "가이드 접기" : "만드는 방법 보기"}
              </button>
            </div>
            <input
              type="url"
              value={settings.webAppUrl}
              onChange={(e) => setSettings({ ...settings, webAppUrl: e.target.value })}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none font-mono text-sm transition"
            />
            <p className="text-xs text-gray-500 mt-1">
              * 등록하면 학생들의 활동 결과(글쓰기, 형성평가, 신청곡 등)가 교사 구글 시트에 자동 기록됩니다.
            </p>
          </div>

          {showGuide && (
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-2 leading-relaxed">
              <div className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                구글 스크립트 연동 3단계 설정 방법:
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>새 구글 시트 생성 후 [확장 프로그램] ➔ [Apps Script] 클릭.</li>
                <li>
                  아래 코드를 붙여넣고 저장:
                  <pre className="bg-amber-100/80 p-2 rounded mt-1 overflow-x-auto text-[10px] font-mono">
{`function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.appendRow([new Date(), data.className, data.activityType, JSON.stringify(data)]);
  return ContentService.createTextOutput("OK");
}`}
                  </pre>
                </li>
                <li>[배포] ➔ [새 배포] ➔ 유형: [웹 앱] 선택, 액세스 권한: <b>[모든 사용자(Anyone)]</b>로 배포 후 생성된 URL을 위에 붙여넣으세요.</li>
              </ol>
            </div>
          )}

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition flex items-center justify-center gap-2 shadow-md shadow-amber-200"
            >
              <Check className="w-5 h-5" />
              설정 저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
