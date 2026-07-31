import React, { useState } from "react";
import { Calculator, Sparkles, CheckCircle, XCircle, HelpCircle, Award, RefreshCw, Send, PenTool } from "lucide-react";
import confetti from "canvas-confetti";
import { callGeminiApi } from "../lib/geminiApi";
import { sendToGAS } from "../lib/gasApi";
import { MathQuestion } from "../types";

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const MathQuiz: React.FC<Props> = ({ onShowToast }) => {
  const [studentName, setStudentName] = useState("");
  const [unit, setUnit] = useState("5학년-자연수의 혼합계산");
  const [difficulty, setDifficulty] = useState<"쉬움" | "보통" | "도전">("보통");
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingGas, setIsSendingGas] = useState(false);

  const units = [
    "5학년-자연수의 혼합계산",
    "5학년-약수와 배수",
    "5학년-분수의 가감",
    "5학년-다각형의 둘레와 넓이",
    "6학년-분수의 나누기",
    "6학년-각기둥과 각뿔",
    "6학년-소수의 나누기",
    "6학년-비와 비율",
    "6학년-직육면체의 겉넓이와 부피",
  ];

  const handleGenerateQuiz = async () => {
    setIsLoading(true);
    setIsSubmitted(false);
    setUserAnswers({});
    setQuestions([]);

    const systemInstruction = `당신은 초등학교 5~6학년 수학 교사 및 형성평가 출제 전문가입니다.
단원: [${unit}], 난이도: [${difficulty}]에 맞춰 4문항의 객관식 퀴즈를 생성하세요.

반드시 오직 다음과 같은 JSON 형식으로만 응답해야 합니다:
[
  {
    "id": 1,
    "question": "문제 내용 (예: 24 - (6 + 8) × 2 의 값은 얼마인가요?)",
    "options": ["보기1", "보기2", "보기3", "보기4"],
    "correctAnswer": 0, // 0-indexed 번호
    "explanation": "초등 5-6학년 눈높이에 맞는 단계별 친절한 풀이 과정 설명"
  }
]`;

    const prompt = `초등 5-6학년 수학 단원 [${unit}] 난이도 [${difficulty}] 형성평가 4문항을 출제해 주세요.`;

    try {
      const rawResult = await callGeminiApi({
        action: "math_quiz",
        prompt,
        systemInstruction,
        isJson: true,
      });

      const jsonMatch = rawResult.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("퀴즈 데이터를 해석하지 못했습니다.");
      }

      const parsed: MathQuestion[] = JSON.parse(jsonMatch[0]);
      setQuestions(parsed);
      onShowToast("수학 형성평가 문제 생성이 완료되었습니다! 📐", "success");
    } catch (err: any) {
      console.error(err);
      onShowToast(err.message || "수학 문제 생성 중 오류가 발생했습니다.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (qId: number, optionIdx: number) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleCheckAnswers = () => {
    if (Object.keys(userAnswers).length < questions.length) {
      onShowToast("모든 문제의 정답을 선택해 주세요!", "error");
      return;
    }

    setIsSubmitted(true);

    // Calculate score
    let correctCount = 0;
    questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    if (correctCount === questions.length) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
      onShowToast("축하합니다! 100점 만점입니다! 🎉💯", "success");
    } else {
      onShowToast(`채점이 완료되었습니다. (${correctCount}/${questions.length} 정답)`, "info");
    }
  };

  const handleSubmitGas = async () => {
    if (!studentName.trim()) {
      onShowToast("이름을 입력해 주세요!", "error");
      return;
    }

    let correctCount = 0;
    questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) correctCount++;
    });

    setIsSendingGas(true);
    const result = await sendToGAS("수학_형성평가", {
      studentName,
      unit,
      difficulty,
      score: `${correctCount} / ${questions.length}`,
      percentage: Math.round((correctCount / questions.length) * 100),
    });

    if (result.success) {
      onShowToast(result.message, "success");
    } else {
      onShowToast(result.message, "error");
    }
    setIsSendingGas(false);
  };

  const calculateScore = () => {
    let count = 0;
    questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) count++;
    });
    return count;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-amber-100 via-orange-100 to-yellow-50 p-6 rounded-3xl border-2 border-amber-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-md shadow-amber-200">
            <Calculator className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-amber-950">
              수학 AI 맞춤 형성평가 📐
            </h2>
            <p className="text-sm text-amber-800">
              단원별 자동 문제 생성 & 실시간 자동 채점 및 단계별 풀이 설명
            </p>
          </div>
        </div>

        {/* Student Name */}
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur px-3 py-2 rounded-2xl border border-amber-200 shadow-xs">
          <PenTool className="w-4 h-4 text-amber-500" />
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="이름 입력 (예: 이영희)"
            className="text-xs sm:text-sm font-bold text-gray-800 bg-transparent outline-none w-32 sm:w-40"
          />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white p-5 rounded-3xl border-2 border-gray-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">단원 선택</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-xs sm:text-sm font-bold text-gray-800"
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">난이도</label>
            <div className="flex gap-2">
              {(["쉬움", "보통", "도전"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
                    difficulty === d
                      ? "bg-amber-500 text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="md:pt-5">
            <button
              onClick={handleGenerateQuiz}
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm shadow-md shadow-amber-200 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>문제 출제 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>형성평가 퀴즈 생성</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Quiz Area */}
      {questions.length > 0 ? (
        <div className="space-y-6">
          {questions.map((q, idx) => {
            const isCorrect = userAnswers[q.id] === q.correctAnswer;
            return (
              <div
                key={q.id}
                className={`bg-white p-6 rounded-3xl border-2 transition-all shadow-sm ${
                  isSubmitted
                    ? isCorrect
                      ? "border-emerald-300 bg-emerald-50/20"
                      : "border-rose-300 bg-rose-50/20"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <h3 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 text-xs font-black flex items-center justify-center shrink-0">
                      Q{idx + 1}
                    </span>
                    <span>{q.question}</span>
                  </h3>

                  {isSubmitted && (
                    <div>
                      {isCorrect ? (
                        <span className="flex items-center gap-1 text-emerald-600 font-extrabold text-sm bg-emerald-100 px-3 py-1 rounded-full">
                          <CheckCircle className="w-4 h-4" /> 정답!
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-rose-600 font-extrabold text-sm bg-rose-100 px-3 py-1 rounded-full">
                          <XCircle className="w-4 h-4" /> 오답
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = userAnswers[q.id] === optIdx;
                    const isRightOption = q.correctAnswer === optIdx;

                    let btnStyle = "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100";

                    if (isSubmitted) {
                      if (isRightOption) {
                        btnStyle = "bg-emerald-500 text-white border-emerald-600 font-bold shadow-xs";
                      } else if (isSelected && !isRightOption) {
                        btnStyle = "bg-rose-500 text-white border-rose-600 line-through";
                      } else {
                        btnStyle = "bg-gray-100 border-gray-200 text-gray-400 opacity-60";
                      }
                    } else if (isSelected) {
                      btnStyle = "bg-amber-500 text-white border-amber-600 font-bold shadow-md shadow-amber-200";
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectAnswer(q.id, optIdx)}
                        className={`p-3.5 rounded-2xl border-2 text-left text-xs sm:text-sm transition flex items-center gap-3 ${btnStyle}`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-black/5 flex items-center justify-center font-bold text-xs shrink-0">
                          {optIdx + 1}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {isSubmitted && (
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-amber-600" />
                      친절한 단계별 풀이 과정:
                    </p>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Action Bar */}
          <div className="bg-white p-6 rounded-3xl border-2 border-amber-200 shadow-md flex flex-wrap items-center justify-between gap-4">
            {!isSubmitted ? (
              <button
                onClick={handleCheckAnswers}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-lg shadow-amber-200 transition"
              >
                정답 제출 및 자동 채점하기
              </button>
            ) : (
              <div className="w-full flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Award className="w-8 h-8 text-amber-500" />
                  <div>
                    <span className="text-xs text-gray-500 font-bold block">나의 평가 결과</span>
                    <span className="text-xl font-black text-gray-800">
                      {calculateScore()} / {questions.length} 문제 정답 (
                      {Math.round((calculateScore() / questions.length) * 100)}점)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSubmitGas}
                    disabled={isSendingGas}
                    className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSendingGas ? "전송 중..." : "구글 시트에 점수 저장"}</span>
                  </button>

                  <button
                    onClick={handleGenerateQuiz}
                    className="px-5 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs sm:text-sm transition flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>새 문제 풀어보기</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border-2 border-gray-100 shadow-sm text-center text-gray-400 space-y-3">
          <Calculator className="w-16 h-16 text-amber-200 mx-auto" />
          <p className="text-sm font-medium">
            원하는 수학 단원과 난이도를 선택한 뒤<br />
            <b>[형성평가 퀴즈 생성]</b> 버튼을 누르면 AI 맞춤 문제가 출제됩니다!
          </p>
        </div>
      )}
    </div>
  );
};
