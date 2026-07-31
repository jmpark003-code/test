import React, { useState } from "react";
import { BookOpen, Sparkles, CheckCircle2, Send, RotateCcw, Lightbulb, PenTool, Award } from "lucide-react";
import { callGeminiApi } from "../lib/geminiApi";
import { sendToGAS } from "../lib/gasApi";
import { WritingFeedback } from "../types";

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const KoreanClinic: React.FC<Props> = ({ onShowToast }) => {
  const [studentName, setStudentName] = useState("");
  const [genre, setGenre] = useState("일기");
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const genres = ["일기", "독후감", "기행문(기행 수필)", "주장하는 글", "설명하는 글", "자유 글쓰기/시"];

  const sampleTexts: Record<string, string> = {
    일기: "오늘 학교에서 친구들과 축구를 했다. 내가 골을 넣어서 기분이 정말 조았다. 선생님이 칭찬해주셔서 기분이 짱이였다.",
    독후감: "나는 오늘 안중근 의사 전기문을 읽었다. 하얼빈 역에서 이토 히로부미를 쏘았다는 장면에서 가슴이 찡했다. 나라를 위해 일한 안중근 의사가 멋찌다.",
    주장하는글: "지구온난화를 막기 위해 일회용품 사용을 줄여야 한다. 왜냐하면 지구가 점점 뜨거워져서 북극곰이 살 곳이 없어지기 때문이다. 우리 모두 텀블러를 쓰자.",
  };

  const handleAnalyze = async () => {
    if (!userInput.trim()) {
      onShowToast("글 내용을 작성하거나 선택해 주세요!", "error");
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    const systemInstruction = `당신은 초등학교 5~6학년 국어 교사 및 AI 글쓰기 클리닉 전문가입니다.
학생이 제출한 [장르: ${genre}] 글을 분석하여 JSON 형식으로 피드백을 작성하세요.

응답은 오직 다음과 같은 유효한 JSON 형식이어야 합니다:
{
  "praise": "학생의 글에서 돋보이는 점에 대한 따뜻하고 구체적인 칭찬 1~2문장 (예: '참 잘했어요! ~한 표현이 정말 인상적이에요.')",
  "grammarCorrections": [
    {
      "original": "틀린 문장이나 단어",
      "corrected": "바르게 고친 문장이나 단어",
      "reason": "초등 5-6학년이 이해하기 쉬운 이유 설명"
    }
  ],
  "expressionTips": [
    "어휘력을 높일 수 있는 더 멋진 관용어, 생생한 감각적 표현 제안 1",
    "제안 2"
  ],
  "improvedFullText": "맞춤법과 표현을 매끄럽게 보완한 완성도 높은 전체 글"
}`;

    const prompt = `[학생 글 - 장르: ${genre}]\n${userInput}`;

    try {
      const rawResult = await callGeminiApi({
        action: "korean_clinic",
        prompt,
        systemInstruction,
        isJson: true,
      });

      // Parse JSON from response
      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("AI 피드백 형식을 해석하지 못했습니다.");
      }

      const parsed: WritingFeedback = JSON.parse(jsonMatch[0]);
      setFeedback(parsed);
      onShowToast("AI 글쓰기 진단이 완료되었습니다! ✨", "success");
    } catch (err: any) {
      console.error(err);
      onShowToast(err.message || "글쓰기 분석 중 오류가 발생했습니다.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitToGas = async () => {
    if (!studentName.trim()) {
      onShowToast("제출 전 학생 이름을 입력해 주세요!", "error");
      return;
    }
    if (!feedback) return;

    setIsSubmitting(true);
    const result = await sendToGAS("국어_글쓰기클리닉", {
      studentName,
      genre,
      originalText: userInput,
      praise: feedback.praise,
      improvedFullText: feedback.improvedFullText,
    });

    if (result.success) {
      onShowToast(result.message, "success");
    } else {
      onShowToast(result.message, "error");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Card */}
      <div className="bg-gradient-to-r from-rose-100 via-pink-100 to-rose-50 p-6 rounded-3xl border-2 border-rose-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-500 text-white rounded-2xl shadow-md shadow-rose-200">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-rose-950">
              국어 AI 글쓰기 클리닉 📝
            </h2>
            <p className="text-sm text-rose-800">
              맞춤법 교정부터 멋진 어휘 제안까지! AI 선생님의 친절한 1:1 글쓰기 칭찬 피드백
            </p>
          </div>
        </div>

        {/* Name input */}
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur px-3 py-2 rounded-2xl border border-rose-200 shadow-xs">
          <PenTool className="w-4 h-4 text-rose-500" />
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="이름 입력 (예: 김철수)"
            className="text-xs sm:text-sm font-bold text-gray-800 bg-transparent outline-none w-32 sm:w-40"
          />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Input Section */}
        <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            {/* Genre selector */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                글의 종류 (장르) 선택
              </label>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGenre(g)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      genre === g
                        ? "bg-rose-500 text-white shadow-sm"
                        : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Sample Button */}
            {sampleTexts[genre] && (
              <button
                onClick={() => setUserInput(sampleTexts[genre])}
                className="text-xs text-rose-600 hover:underline flex items-center gap-1 font-medium"
              >
                💡 [{genre}] 예시글 채워넣기
              </button>
            )}

            {/* Textarea */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                내 글 작성하기
              </label>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="여기에 작성한 일기, 독후감, 주장하는 글 등을 입력해 보세요."
                rows={8}
                className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition text-sm leading-relaxed"
              />
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-black text-base shadow-lg shadow-rose-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-5 h-5 animate-spin" />
                <span>AI 선생님이 글을 읽고 있어요...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>AI 글쓰기 피드백 받기</span>
              </>
            )}
          </button>
        </div>

        {/* Right Output Section */}
        <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col justify-between min-h-[400px]">
          {feedback ? (
            <div className="space-y-5 animate-fade-in">
              {/* Praise Header */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200 flex items-start gap-3">
                <Award className="w-7 h-7 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-amber-900 text-sm">🌟 칭찬 한마디!</h3>
                  <p className="text-sm text-gray-800 leading-relaxed font-medium mt-1">
                    {feedback.praise}
                  </p>
                </div>
              </div>

              {/* Grammar Corrections */}
              {feedback.grammarCorrections && feedback.grammarCorrections.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    맞춤법 & 띄어쓰기 돋보기
                  </h3>
                  <div className="space-y-2">
                    {feedback.grammarCorrections.map((item, idx) => (
                      <div key={idx} className="p-3 bg-rose-50/70 rounded-2xl border border-rose-100 text-xs space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="line-through text-rose-500 font-medium">{item.original}</span>
                          <span className="text-gray-400">➔</span>
                          <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">{item.corrected}</span>
                        </div>
                        <p className="text-gray-600">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Expression Tips */}
              {feedback.expressionTips && feedback.expressionTips.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    더 멋진 표현 꿀팁
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
                    {feedback.expressionTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improved Text */}
              <div className="space-y-1.5">
                <h3 className="font-bold text-gray-800 text-sm">📝 멋지게 다듬은 완성글</h3>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs sm:text-sm leading-relaxed text-gray-800 font-sans">
                  {feedback.improvedFullText}
                </div>
              </div>

              {/* Submit to GAS button */}
              <button
                onClick={handleSubmitToGas}
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md shadow-emerald-200 transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? "제출 중..." : "선생님 구글 시트에 제출하기"}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-12 space-y-3">
              <BookOpen className="w-16 h-16 text-rose-200" />
              <p className="text-sm font-medium">
                왼쪽에 글을 작성하고 버튼을 누르면
                <br />
                AI 선생님의 따뜻한 피드백이 여기에 나타나요!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
