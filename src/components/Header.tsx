import React from "react";
import {
  BookOpen,
  Calculator,
  Gamepad2,
  Music,
  Users,
  Compass,
  Mic,
  QrCode,
  Settings,
  Tv,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { ActivityMode, ViewMode } from "../types";

interface Props {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  activeMode: ActivityMode;
  setActiveMode: (mode: ActivityMode) => void;
  onOpenGasSettings: () => void;
  onOpenQrCode: () => void;
  classNameStr: string;
}

export const Header: React.FC<Props> = ({
  viewMode,
  setViewMode,
  activeMode,
  setActiveMode,
  onOpenGasSettings,
  onOpenQrCode,
  classNameStr,
}) => {
  const modes: { id: ActivityMode; label: string; icon: React.ReactNode; color: string; hoverBg: string }[] = [
    { id: "korean", label: "국어 클리닉", icon: <BookOpen className="w-4 h-4" />, color: "from-rose-400 to-pink-500", hoverBg: "hover:bg-rose-50" },
    { id: "math", label: "수학 형성평가", icon: <Calculator className="w-4 h-4" />, color: "from-amber-400 to-orange-500", hoverBg: "hover:bg-amber-50" },
    { id: "activity", label: "창체 교실놀이", icon: <Gamepad2 className="w-4 h-4" />, color: "from-emerald-400 to-teal-500", hoverBg: "hover:bg-emerald-50" },
    { id: "jukebox", label: "신청곡 Jukebox", icon: <Music className="w-4 h-4" />, color: "from-purple-400 to-indigo-500", hoverBg: "hover:bg-purple-50" },
    { id: "persona", label: "사회·도덕 대화", icon: <Users className="w-4 h-4" />, color: "from-sky-400 to-blue-500", hoverBg: "hover:bg-sky-50" },
    { id: "science", label: "과학 탐구", icon: <Compass className="w-4 h-4" />, color: "from-teal-400 to-emerald-500", hoverBg: "hover:bg-teal-50" },
    { id: "english", label: "영어 말하기", icon: <Mic className="w-4 h-4" />, color: "from-indigo-400 to-violet-500", hoverBg: "hover:bg-indigo-50" },
  ];

  return (
    <header className="bg-white/90 backdrop-blur-md border-b-2 border-indigo-100 sticky top-0 z-40 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between py-3 gap-3">
          {/* Logo & Class Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-200">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black text-gray-800 tracking-tight">
                  초등 올인원 학급 마당
                </h1>
                <span className="bg-indigo-100 text-indigo-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  {classNameStr || "5-6학년"}
                </span>
              </div>
              <p className="text-xs text-gray-500 hidden sm:block">
                초등 5~6학년 맞춤 AI 학급 활동 & 형성평가 플랫폼
              </p>
            </div>
          </div>

          {/* Right Controls: View Toggle & Buttons */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* View Mode Switch */}
            <div className="bg-gray-100 p-1 rounded-2xl flex items-center border border-gray-200 shadow-inner">
              <button
                onClick={() => setViewMode("student")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === "student"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                학생 모드
              </button>
              <button
                onClick={() => setViewMode("teacher")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === "teacher"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                교사 TV 화면
              </button>
            </div>

            {/* QR Code Button */}
            <button
              onClick={onOpenQrCode}
              className="p-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-600 border border-sky-200 font-bold text-xs flex items-center gap-1 transition shadow-xs"
              title="학생 접속 QR코드 열기"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden md:inline">QR 코드</span>
            </button>

            {/* GAS Settings Button */}
            <button
              onClick={onOpenGasSettings}
              className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-xs flex items-center gap-1 transition shadow-xs"
              title="교사 구글 시트 설정"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline">구글시트 연동</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 overflow-x-auto pb-2 pt-1 scrollbar-none">
          {modes.map((mode) => {
            const isActive = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap border shrink-0 ${
                  isActive
                    ? `bg-gradient-to-r ${mode.color} text-white border-transparent shadow-md`
                    : `bg-white text-gray-600 border-gray-200 ${mode.hoverBg} hover:border-gray-300`
                }`}
              >
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
