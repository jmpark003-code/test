import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { KoreanClinic } from "./components/KoreanClinic";
import { MathQuiz } from "./components/MathQuiz";
import { ClassPlay } from "./components/ClassPlay";
import { Jukebox } from "./components/Jukebox";
import { HistoryPersona } from "./components/HistoryPersona";
import { ScienceClinic } from "./components/ScienceClinic";
import { EnglishClinic } from "./components/EnglishClinic";
import { GasSettingsModal } from "./components/GasSettingsModal";
import { QrCodeModal } from "./components/QrCodeModal";
import { ToastContainer } from "./components/Toast";
import { ActivityMode, ToastMessage, ViewMode, GasSettings } from "./types";
import { getGasSettings } from "./lib/gasApi";

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>("student");
  const [activeMode, setActiveMode] = useState<ActivityMode>("korean");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [gasSettings, setGasSettings] = useState<GasSettings>({
    webAppUrl: "",
    className: "5학년 1반",
    teacherName: "김선생님",
  });

  const [isGasModalOpen, setIsGasModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  useEffect(() => {
    setGasSettings(getGasSettings());
  }, []);

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleGasSaveSuccess = (msg: string) => {
    setGasSettings(getGasSettings());
    addToast(msg, "success");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-indigo-200">
      {/* Header */}
      <Header
        viewMode={viewMode}
        setViewMode={setViewMode}
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        onOpenGasSettings={() => setIsGasModalOpen(true)}
        onOpenQrCode={() => setIsQrModalOpen(true)}
        classNameStr={gasSettings.className}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {viewMode === "teacher" ? (
          <TeacherDashboard
            classNameStr={gasSettings.className}
            teacherName={gasSettings.teacherName}
            gasUrl={gasSettings.webAppUrl}
            onSelectMode={(mode) => {
              setActiveMode(mode);
              setViewMode("student");
            }}
            onOpenGasSettings={() => setIsGasModalOpen(true)}
            onShowToast={addToast}
          />
        ) : (
          <div className="space-y-6">
            {activeMode === "korean" && <KoreanClinic onShowToast={addToast} />}
            {activeMode === "math" && <MathQuiz onShowToast={addToast} />}
            {activeMode === "activity" && <ClassPlay onShowToast={addToast} />}
            {activeMode === "jukebox" && <Jukebox onShowToast={addToast} />}
            {activeMode === "persona" && <HistoryPersona onShowToast={addToast} />}
            {activeMode === "science" && <ScienceClinic onShowToast={addToast} />}
            {activeMode === "english" && <EnglishClinic onShowToast={addToast} />}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        <p>
          © 초등 5~6학년 학급 활동 플랫폼 | {gasSettings.className} ({gasSettings.teacherName})
        </p>
      </footer>

      {/* Modals & Toasts */}
      <GasSettingsModal
        isOpen={isGasModalOpen}
        onClose={() => setIsGasModalOpen(false)}
        onSaveSuccess={handleGasSaveSuccess}
      />

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onShowToast={addToast}
      />

      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
