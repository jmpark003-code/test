import React, { useState } from "react";
import { Compass, Sparkles, TestTube, HelpCircle, Lightbulb, Send, CheckCircle2 } from "lucide-react";
import { callGeminiApi } from "../lib/geminiApi";

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

interface ScienceResult {
  principle: string;
  experimentMission: string;
  curiosityQuestion: string;
}

export const ScienceClinic: React.FC<Props> = ({ onShowToast }) => {
  const [topic, setTopic] = useState("날씨와 우리 생활");
  const [userQuestion, setUserQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScienceResult | null>(null);

  const topics = [
    "생물과 환경",
    "날씨와 우리 생활",
    "물체의 운동",
    "빛과 렌즈",
    "산과 염기",
    "계절의 변화",
    "지구와 달",
    "자유 생활 호기심",
  ];

  const sampleQuestions: Record<string, string> = {
    "날씨와 우리 생활": "무지개는 왜 비가 온 뒤에 하늘에 동그랗게 생길까요?",
    "빛과 렌즈": "돋보기로 햇빛을 모으면 왜 종이가 탈까요?",
    "산과 염기": "사이다에 식초나 레몬즙을 넣으면 어떤 반응이 일어나나요?",
    "생물과 환경": "식물은 밤이 되면 왜 이산화탄소를 배출하고 산소를 마시나요?",
  };

  const handleAnalyzeScience = async () => {
    if (!userQuestion.trim()) {
      onShowToast("궁금한 과학 질문이나 현상을 입력해 주세요!", "error");
      return;
    }

    setIsLoading(true);
    setResult(null);

    const systemInstruction = `당신은 초등학교 5~6학년 과학 교사 및 과학 탐구 클리닉 전문가입니다.
주제: [${topic}]
학생의 호기심 질문에 대해 JSON 형식으로 답변하세요.

JSON 응답 형식:
{
  "principle": "초등 5~6학년 교과 수준에 맞는 과학 원리 설명 (3~4문장, 다정하고 명쾌함)",
  "experimentMission": "집이나 교실에서 안전하고 쉽게 해볼 수 있는 간단한 탐구/관찰 과제 미션",
  "curiosityQuestion": "학생의 탐구심을 자극하는 흥미로운 꼬리질문 퀴즈 1가지"
}`;

    try {
      const rawResult = await callGeminiApi({
        action: "science_clinic",
        prompt: `[과학 질문]\n${userQuestion}`,
        systemInstruction,
        isJson: true,
      });

      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("과학 피드백을 해석하지 못했습니다.");
      }

      const parsed: ScienceResult = JSON.parse(jsonMatch[0]);
      setResult(parsed);
      onShowToast("과학 탐구 원리와 미션이 준비되었습니다! 🔬", "success");
    } catch (err: any) {
      console.error(err);
      onShowToast(err.message || "과학 분석 중 오류가 발생했습니다.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title */}
      <div className="bg-gradient-to-r from-teal-100 via-emerald-100 to-cyan-50 p-6 rounded-3xl border-2 border-teal-200 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-teal-500 text-white rounded-2xl shadow-md shadow-teal-200">
            <Compass className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-teal-950">
              과학 AI 탐구 클리닉 🔬
            </h2>
            <p className="text-sm text-teal-800">
              초등 5~6학년 과학 현상 원리 해설 & 방구석 탐구 실험 미션 제안
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">교과 단원 주제 선택</label>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTopic(t);
                    if (sampleQuestions[t]) setUserQuestion(sampleQuestions[t]);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    topic === t ? "bg-teal-500 text-white" : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">궁금한 과학 현상 질문하기</label>
            <textarea
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              placeholder="예: 하늘은 왜 파란색인가요? 무지개는 어떻게 생기나요?"
              rows={6}
              className="w-full p-4 rounded-2xl border-2 border-gray-200 outline-none focus:border-teal-400 text-xs sm:text-sm leading-relaxed"
            />
          </div>

          <button
            onClick={handleAnalyzeScience}
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-black text-sm shadow-md shadow-teal-200 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-5 h-5 animate-spin" />
                <span>AI 박사님이 관찰/원리를 분석 중...</span>
              </>
            ) : (
              <>
                <TestTube className="w-5 h-5" />
                <span>과학 탐구 원리 & 미션 받기</span>
              </>
            )}
          </button>
        </div>

        {/* Output */}
        <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col justify-between min-h-[380px]">
          {result ? (
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 bg-teal-50 rounded-2xl border border-teal-200 space-y-1">
                <h3 className="font-extrabold text-teal-900 text-sm flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-teal-600" />
                  🔍 알쏭달쏭 과학 원리 해설
                </h3>
                <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-medium">
                  {result.principle}
                </p>
              </div>

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                <h3 className="font-extrabold text-emerald-900 text-sm flex items-center gap-1.5">
                  <TestTube className="w-4 h-4 text-emerald-600" />
                  🧪 방구석/교실 간단 탐구 미션!
                </h3>
                <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-medium">
                  {result.experimentMission}
                </p>
              </div>

              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
                <h3 className="font-extrabold text-amber-900 text-sm flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  ❓ 호기심 자극 꼬리질문 퀴즈
                </h3>
                <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-medium">
                  {result.curiosityQuestion}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-12 space-y-3">
              <Compass className="w-16 h-16 text-teal-200" />
              <p className="text-sm font-medium">
                궁금한 과학 단원 주제와 질문을 작성하면
                <br />
                AI 과학 교사 선생님이 알기 쉽게 원리와 탐구 미션을 알려줍니다.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
