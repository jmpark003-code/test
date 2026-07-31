import React, { useState } from "react";
import {
  Tv,
  QrCode,
  Copy,
  Check,
  Megaphone,
  BookOpen,
  Calculator,
  Gamepad2,
  Music,
  Users,
  Compass,
  Mic,
  Settings,
  Sparkles,
} from "lucide-react";
import QRCode from "qrcode";
import { ActivityMode } from "../types";

interface Props {
  classNameStr: string;
  teacherName: string;
  gasUrl: string;
  onSelectMode: (mode: ActivityMode) => void;
  onOpenGasSettings: () => void;
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const TeacherDashboard: React.FC<Props> = ({
  classNameStr,
  teacherName,
  gasUrl,
  onSelectMode,
  onOpenGasSettings,
  onShowToast,
}) => {
  const [notice, setNotice] = useState("오늘의 모둠 활동과 형성평가에 적극적으로 참여해 보세요! ✨");
  const [isEditingNotice, setIsEditingNotice] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const currentUrl = window.location.href;

  React.useEffect(() => {
    QRCode.toDataURL(currentUrl, { width: 220, margin: 1, color: { dark: "#1e293b", light: "#ffffff" } })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error(err));
  }, [currentUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      onShowToast("학급 접속 링크가 복사되었습니다! 📋", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      onShowToast("복사 실패", "error");
    }
  };

  const modeCards: { id: ActivityMode; title: string; desc: string; icon: React.ReactNode; bg: string; border: string }[] = [
    { id: "korean", title: "1. 국어 AI 글쓰기 클리닉", desc: "맞춤법, 띄어쓰기, 문맥 교정 및 1:1 칭찬", icon: <BookOpen className="w-6 h-6 text-rose-500" />, bg: "bg-rose-50/80", border: "border-rose-200" },
    { id: "math", title: "2. 수학 AI 형성평가", desc: "5-6학년 단원 맞춤 퀴즈 출제 & 자동 채점", icon: <Calculator className="w-6 h-6 text-amber-500" />, bg: "bg-amber-50/80", border: "border-amber-200" },
    { id: "activity", title: "3. 창체 교실 놀이 추천", desc: "실내/교실 협동 놀이 규칙 & AI 창작 놀이", icon: <Gamepad2 className="w-6 h-6 text-emerald-500" />, bg: "bg-emerald-50/80", border: "border-emerald-200" },
    { id: "jukebox", title: "4. 쉬는시간 Jukebox", desc: "희망 신청곡 접수 & AI 관람가 유해성 검증", icon: <Music className="w-6 h-6 text-purple-500" />, bg: "bg-purple-50/80", border: "border-purple-200" },
    { id: "persona", title: "5. 사회·도덕 역사 대화", desc: "역사적 인물 가상 인터뷰 & 학급 고민상담소", icon: <Users className="w-6 h-6 text-sky-500" />, bg: "bg-sky-50/80", border: "border-sky-200" },
    { id: "science", title: "6. 과학 AI 탐구 클리닉", desc: "교과 현상 원리 해설 & 방구석 탐구 미션", icon: <Compass className="w-6 h-6 text-teal-500" />, bg: "bg-teal-50/80", border: "border-teal-200" },
    { id: "english", title: "7. 영어 말하기 클리닉", desc: "Web Speech API 음성 말하기 & 발음/문법 피드백", icon: <Mic className="w-6 h-6 text-indigo-500" />, bg: "bg-indigo-50/80", border: "border-indigo-200" },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Top Banner for Big TV Screen */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-white/20 backdrop-blur text-white text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                <Tv className="w-3.5 h-3.5" /> TV 대형 공유 화면
              </span>
              <span className="bg-amber-400 text-slate-950 text-xs px-3 py-1 rounded-full font-extrabold">
                {classNameStr || "5학년 1반"}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              {classNameStr} 학급 온·오프라인 활동 마당 🌟
            </h2>
            <p className="text-sm sm:text-base text-purple-100 mt-1 font-medium">
              담당: {teacherName || "담임 선생님"} | 학생들은 아래 QR코드로 태블릿/스마트폰에 접속하세요!
            </p>
          </div>

          <button
            onClick={onOpenGasSettings}
            className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-bold transition flex items-center gap-2 backdrop-blur"
          >
            <Settings className="w-4 h-4" />
            <span>{gasUrl ? "구글 시트 연동 중 🟢" : "구글 시트 미연동 🔴"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: QR Access Widget */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border-2 border-indigo-100 shadow-sm text-center flex flex-col items-center justify-between space-y-4">
          <div>
            <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full inline-block mb-2">
              STUDENT CONNECT
            </span>
            <h3 className="text-xl font-black text-gray-800">학생 접속 QR 코드</h3>
            <p className="text-xs text-gray-500 mt-1">태블릿, 크롬북, 스마트폰 스캔</p>
          </div>

          {qrDataUrl ? (
            <div className="bg-indigo-50/50 p-4 rounded-3xl border border-indigo-100 shadow-inner">
              <img src={qrDataUrl} alt="Classroom App QR" className="w-48 h-48 rounded-xl mx-auto shadow-sm" />
            </div>
          ) : (
            <div className="w-48 h-48 bg-gray-100 rounded-2xl flex items-center justify-center text-xs text-gray-400">
              QR 생성 중...
            </div>
          )}

          <button
            onClick={handleCopyLink}
            className={`w-full py-3 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              copied
                ? "bg-emerald-500 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200"
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "클립보드 복사 완료!" : "학생 접속 링크 복사하기"}</span>
          </button>
        </div>

        {/* Right Side: Class Notice & Activity Launchpad */}
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Notice */}
          <div className="bg-amber-50 p-6 rounded-3xl border-2 border-amber-200 shadow-sm relative">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base">
                <Megaphone className="w-5 h-5 text-amber-600 animate-bounce" />
                <span>오늘의 학급 알림장 📢</span>
              </div>
              <button
                onClick={() => setIsEditingNotice(!isEditingNotice)}
                className="text-xs text-amber-800 underline font-bold"
              >
                {isEditingNotice ? "수정 완료" : "알림 내용 수정"}
              </button>
            </div>

            {isEditingNotice ? (
              <input
                type="text"
                value={notice}
                onChange={(e) => setNotice(e.target.value)}
                className="w-full p-3 rounded-xl border border-amber-300 bg-white font-bold text-sm text-gray-800 outline-none"
              />
            ) : (
              <p className="text-base font-bold text-amber-950 leading-relaxed">{notice}</p>
            )}
          </div>

          {/* Activity Modes Grid */}
          <div>
            <h3 className="font-extrabold text-gray-800 text-base mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              학급 활동 모드 바로가기 (7가지)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {modeCards.map((card) => (
                <button
                  key={card.id}
                  onClick={() => onSelectMode(card.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition hover:scale-[1.02] shadow-xs flex items-center gap-3 ${card.bg} ${card.border}`}
                >
                  <div className="p-2.5 bg-white rounded-xl shadow-xs shrink-0">{card.icon}</div>
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900">{card.title}</h4>
                    <p className="text-xs text-gray-600 mt-0.5 leading-snug">{card.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
