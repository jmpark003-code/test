import React, { useEffect, useState } from "react";
import { X, QrCode, Copy, Check, Smartphone, Monitor } from "lucide-react";
import QRCode from "qrcode";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: "success" | "info") => void;
}

export const QrCodeModal: React.FC<Props> = ({ isOpen, onClose, onShowToast }) => {
  const [qrUrl, setQrUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const currentAppUrl = window.location.href;

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(currentAppUrl, { width: 300, margin: 2, color: { dark: "#1e293b", light: "#ffffff" } })
        .then((url) => setQrUrl(url))
        .catch((err) => console.error("QR Code Error:", err));
    }
  }, [isOpen, currentAppUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentAppUrl);
      setCopied(true);
      onShowToast("학급 접속 링크가 클립보드에 복사되었습니다! 📋", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      onShowToast("링크 복사에 실패했습니다.", "info");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border-4 border-sky-200 text-center relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 mb-3">
          <QrCode className="w-7 h-7" />
        </div>

        <h2 className="text-2xl font-black text-gray-800 mb-1">학생 접속 QR 코드</h2>
        <p className="text-sm text-gray-500 mb-4">
          태블릿이나 스마트폰 카메라로 QR 코드를 스캔하세요!
        </p>

        {qrUrl ? (
          <div className="bg-sky-50 p-4 rounded-2xl border border-sky-100 inline-block mb-4 shadow-inner">
            <img src={qrUrl} alt="Class App QR Code" className="w-56 h-56 mx-auto rounded-lg shadow-sm" />
          </div>
        ) : (
          <div className="w-56 h-56 mx-auto flex items-center justify-center text-gray-400 bg-gray-100 rounded-2xl mb-4">
            QR 코드 생성 중...
          </div>
        )}

        <div className="bg-gray-50 rounded-2xl p-3 border border-gray-200 mb-4 text-left flex items-center justify-between gap-2">
          <div className="truncate text-xs font-mono text-gray-600">{currentAppUrl}</div>
          <button
            onClick={handleCopy}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
              copied
                ? "bg-emerald-500 text-white"
                : "bg-sky-500 hover:bg-sky-600 text-white shadow-sm"
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "복사됨" : "링크 복사"}
          </button>
        </div>

        <div className="text-xs text-gray-500 flex items-center justify-center gap-3">
          <span className="flex items-center gap-1"><Smartphone className="w-4 h-4 text-sky-500" /> 모바일/태블릿</span>
          <span className="flex items-center gap-1"><Monitor className="w-4 h-4 text-emerald-500" /> 크롬북/PC</span>
        </div>
      </div>
    </div>
  );
};
