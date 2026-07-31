import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, Sparkles, Languages, CheckCircle2, Award, RotateCcw, Send } from "lucide-react";
import { callGeminiApi } from "../lib/geminiApi";
import { EnglishSpeechFeedback } from "../types";

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const EnglishClinic: React.FC<Props> = ({ onShowToast }) => {
  const [subTab, setSubTab] = useState<"translate" | "speech">("speech");

  // Translation state
  const [transInput, setTransInput] = useState("");
  const [transDirection, setTransDirection] = useState<"ko_en" | "en_ko">("ko_en");
  const [transOutput, setTransOutput] = useState<{ result: string; vocab: string[]; example: string } | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // Speech Recognition & Feedback state
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [speechFeedback, setSpeechFeedback] = useState<EnglishSpeechFeedback | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Speech Recognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        let currentText = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript(currentText);
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          onShowToast("마이크 권한이 거부되었습니다. 브라우저 마이크 허용 설정을 확인하세요.", "error");
        } else {
          onShowToast(`음성 인식 오류: ${event.error}`, "error");
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      onShowToast("이 브라우저는 Web Speech API를 직접 지원하지 않습니다. 아래 입력창에 직접 영어를 작성해 보세요!", "info");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      try {
        recognitionRef.current.start();
        setIsListening(true);
        onShowToast("마이크로 영어로 말씀해 보세요! 🎤", "info");
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSpeakText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9; // Friendly clear pace for elementary students
      window.speechSynthesis.speak(utterance);
    } else {
      onShowToast("이 브라우저는 음성 합성(TTS)을 지원하지 않습니다.", "info");
    }
  };

  const handleAnalyzeSpeech = async () => {
    if (!transcript.trim()) {
      onShowToast("음성을 녹음하거나 영어 문장을 입력해 주세요!", "error");
      return;
    }

    setIsAnalyzing(true);
    setSpeechFeedback(null);

    const systemInstruction = `당신은 초등학교 5~6학년 원어민 영어 교사 및 발음/표현 클리닉 전문가입니다.
학생이 말한 영어 문장을 분석하여 JSON으로 피드백을 작성하세요.

JSON 응답 형식:
{
  "transcript": "${transcript}",
  "score": 90, // 0~100 점수
  "praise": "영어로 말하기 시도에 대한 따뜻한 영어/한글 칭찬 (예: 'Great job! 자신감 있게 말해보았군요!')",
  "pronunciationTips": [
    "초등 5-6학년이 주의해야 할 파닉스 및 발음 팁 1",
    "팁 2"
  ],
  "grammarCorrections": "문법적 보완이 필요한 경우 더 올바른 표현 안내",
  "betterExpressions": [
    "더 자연스럽고 멋진 초등 원어민 표현 제안 1",
    "제안 2"
  ]
}`;

    try {
      const rawResult = await callGeminiApi({
        action: "english_speech",
        prompt: `[학생이 말한 영어]\n${transcript}`,
        systemInstruction,
        isJson: true,
      });

      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("영어 피드백을 해석하지 못했습니다.");
      }

      const parsed: EnglishSpeechFeedback = JSON.parse(jsonMatch[0]);
      setSpeechFeedback(parsed);
      onShowToast("영어 발음 & 표현 분석이 완료되었습니다! 🗣️", "success");
    } catch (err: any) {
      console.error(err);
      onShowToast(err.message || "영어 분석 중 오류가 발생했습니다.", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTranslate = async () => {
    if (!transInput.trim()) {
      onShowToast("번역할 문장을 입력해 주세요!", "error");
      return;
    }

    setIsTranslating(true);

    const systemInstruction = `당신은 초등학교 5~6학년 맞춤 AI 영한/한영 번역기입니다.
방향: [${transDirection === "ko_en" ? "한국어 ➔ 영어" : "영어 ➔ 한국어"}]
초등 교과서 눈높이에 맞는 자연스러운 번역, 중요 단어, 활용 예문을 JSON으로 응답하세요.

JSON 응답 형식:
{
  "result": "번역된 문장",
  "vocab": ["중요단어1: 뜻1", "중요단어2: 뜻2"],
  "example": "초등 수준의 추가 활용 예문"
}`;

    try {
      const rawResult = await callGeminiApi({
        action: "english_translate",
        prompt: `[원문]\n${transInput}`,
        systemInstruction,
        isJson: true,
      });

      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        setTransOutput(JSON.parse(jsonMatch[0]));
        onShowToast("번역이 완료되었습니다! 🔤", "success");
      }
    } catch (err: any) {
      console.error(err);
      onShowToast("번역 중 오류가 발생했습니다.", "error");
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-100 via-violet-100 to-purple-50 p-6 rounded-3xl border-2 border-indigo-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-md shadow-indigo-200">
            <Mic className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-indigo-950">
              영어 AI 번역 & 발음/말하기 피드백 🗣️
            </h2>
            <p className="text-sm text-indigo-800">
              마이크 음성 인식(Web Speech API) & Gemini AI 초등 눈높이 발음·문법 피드백
            </p>
          </div>
        </div>

        {/* Subtab Toggle */}
        <div className="bg-white/80 backdrop-blur p-1 rounded-2xl border border-indigo-200 flex items-center">
          <button
            onClick={() => setSubTab("speech")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === "speech" ? "bg-indigo-600 text-white shadow-xs" : "text-indigo-800 hover:bg-indigo-50"
            }`}
          >
            🎤 AI 영어 말하기 피드백
          </button>
          <button
            onClick={() => setSubTab("translate")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === "translate" ? "bg-indigo-600 text-white shadow-xs" : "text-indigo-800 hover:bg-indigo-50"
            }`}
          >
            🔤 초등 AI 번역기
          </button>
        </div>
      </div>

      {subTab === "speech" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Microphone & Input Card */}
          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-extrabold text-gray-800 text-base flex items-center gap-2">
                <Mic className="w-5 h-5 text-indigo-500" />
                영어로 말해보기 (Web Speech API)
              </h3>

              {/* Mic Circle Button */}
              <div className="flex flex-col items-center justify-center py-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
                <button
                  onClick={handleToggleListening}
                  className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
                    isListening
                      ? "bg-rose-500 text-white animate-pulse ring-8 ring-rose-200"
                      : "bg-gradient-to-tr from-indigo-500 to-violet-500 text-white hover:scale-105 shadow-indigo-300"
                  }`}
                >
                  {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
                </button>

                <p className="text-xs font-bold text-indigo-900 mt-3">
                  {isListening ? "듣고 있습니다... 마이크에 크게 말씀하세요!" : "버튼을 누르고 마이크로 영어 말하기"}
                </p>
              </div>

              {/* STT Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-700">인식된 영어 문장 (또는 직접 입력)</label>
                  {transcript && (
                    <button
                      onClick={() => handleSpeakText(transcript)}
                      className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-bold"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 원어민 발음 듣기(TTS)
                    </button>
                  )}
                </div>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="예: Hello, my name is Minjun and I like playing soccer."
                  rows={4}
                  className="w-full p-4 rounded-2xl border-2 border-gray-200 outline-none focus:border-indigo-400 text-xs sm:text-sm font-sans"
                />
              </div>
            </div>

            <button
              onClick={handleAnalyzeSpeech}
              disabled={isAnalyzing}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-black text-sm shadow-md shadow-indigo-200 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Sparkles className="w-5 h-5 animate-spin" />
                  <span>AI 영어 선생님이 분석 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>AI 영어 말하기/발음 진단받기</span>
                </>
              )}
            </button>
          </div>

          {/* Feedback Output */}
          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col justify-between min-h-[380px]">
            {speechFeedback ? (
              <div className="space-y-4 animate-fade-in">
                {/* Score Header */}
                <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Award className="w-8 h-8 text-indigo-500" />
                    <div>
                      <span className="text-xs font-bold text-indigo-900 block">영어 말하기 진단 점수</span>
                      <p className="text-xs text-gray-600">{speechFeedback.praise}</p>
                    </div>
                  </div>
                  <div className="text-2xl font-black text-indigo-600 bg-white px-4 py-1.5 rounded-2xl shadow-xs border">
                    {speechFeedback.score}점
                  </div>
                </div>

                {/* Pronunciation Tips */}
                {speechFeedback.pronunciationTips?.length > 0 && (
                  <div className="p-3.5 bg-violet-50 rounded-2xl border border-violet-100 text-xs space-y-1">
                    <span className="font-bold text-violet-900 block">🗣️ 발음 & 파닉스 팁:</span>
                    <ul className="list-disc pl-4 text-violet-800 space-y-0.5">
                      {speechFeedback.pronunciationTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Grammar */}
                {speechFeedback.grammarCorrections && (
                  <div className="p-3.5 bg-sky-50 rounded-2xl border border-sky-100 text-xs space-y-1">
                    <span className="font-bold text-sky-900 block">✏️ 문법 교정:</span>
                    <p className="text-sky-800">{speechFeedback.grammarCorrections}</p>
                  </div>
                )}

                {/* Better Expressions */}
                {speechFeedback.betterExpressions?.length > 0 && (
                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs space-y-1">
                    <span className="font-bold text-emerald-900 block">💡 더 멋진 표현 제안:</span>
                    <ul className="list-disc pl-4 text-emerald-800 space-y-0.5">
                      {speechFeedback.betterExpressions.map((exp, idx) => (
                        <li key={idx}>
                          <span>{exp}</span>
                          <button
                            onClick={() => handleSpeakText(exp)}
                            className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 hover:underline ml-2 font-bold"
                          >
                            <Volume2 className="w-3 h-3" /> 듣기
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-12 space-y-3">
                <Mic className="w-16 h-16 text-indigo-200" />
                <p className="text-sm font-medium">
                  마이크 버튼을 눌러 영어로 말하면
                  <br />
                  AI 선생님의 발음, 문법, 멋진 표현 꿀팁이 여기에 나타납니다.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Translation Tab */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-800 text-base flex items-center gap-2">
                <Languages className="w-5 h-5 text-indigo-500" />
                초등 맞춤 번역
              </h3>
              <button
                onClick={() => setTransDirection(transDirection === "ko_en" ? "en_ko" : "ko_en")}
                className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200 hover:bg-indigo-100 transition"
              >
                {transDirection === "ko_en" ? "🇰🇷 한국어 ➔ 🇺🇸 영어" : "🇺🇸 영어 ➔ 🇰🇷 한국어"}
              </button>
            </div>

            <textarea
              value={transInput}
              onChange={(e) => setTransInput(e.target.value)}
              placeholder="번역할 문장을 적어보세요."
              rows={6}
              className="w-full p-4 rounded-2xl border-2 border-gray-200 outline-none focus:border-indigo-400 text-xs sm:text-sm"
            />

            <button
              onClick={handleTranslate}
              disabled={isTranslating}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isTranslating ? "번역 중..." : "AI 초등 번역 실행"}
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col justify-between min-h-[320px]">
            {transOutput ? (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-900">번역 결과</span>
                    <button
                      onClick={() => handleSpeakText(transOutput.result)}
                      className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-bold"
                    >
                      <Volume2 className="w-4 h-4" /> 듣기(TTS)
                    </button>
                  </div>
                  <p className="text-base font-black text-indigo-950">{transOutput.result}</p>
                </div>

                {transOutput.vocab?.length > 0 && (
                  <div className="p-3.5 bg-violet-50 rounded-2xl border border-violet-100 text-xs space-y-1">
                    <span className="font-bold text-violet-900 block">📚 교과 단어 노트:</span>
                    <ul className="list-disc pl-4 text-violet-800 space-y-0.5">
                      {transOutput.vocab.map((v, i) => (
                        <li key={i}>{v}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {transOutput.example && (
                  <div className="p-3.5 bg-purple-50 rounded-2xl border border-purple-100 text-xs space-y-1">
                    <span className="font-bold text-purple-900 block">💡 활용 예문:</span>
                    <p className="text-purple-800">{transOutput.example}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-12 space-y-3">
                <Languages className="w-16 h-16 text-indigo-200" />
                <p className="text-sm font-medium">번역 결과가 여기에 나타납니다.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
