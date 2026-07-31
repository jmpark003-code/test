import React, { useState } from "react";
import { Users, MessageSquare, Sparkles, Send, HeartHandshake, UserCheck, HelpCircle } from "lucide-react";
import { callGeminiApi } from "../lib/geminiApi";
import { HistoricalFigure, PersonaMessage } from "../types";

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const HistoryPersona: React.FC<Props> = ({ onShowToast }) => {
  const [subTab, setSubTab] = useState<"history" | "counselor">("history");

  // Historical figure state
  const figures: HistoricalFigure[] = [
    {
      id: "sejong",
      name: "세종대왕",
      era: "조선 시대 (4대 국왕)",
      description: "훈민정음 창제 및 측우기·자격루 등 과학기술 발전",
      avatar: "👑",
      greeting: "반갑구나! 백성을 사랑하는 마음으로 훈민정음을 만든 세종이니라. 무엇이 궁금한가?",
      sampleQuestions: [
        "훈민정음을 창제하실 때 가장 어려웠던 점은 무엇인가요?",
        "신하들의 반대를 무릅쓰고 한글을 만드신 이유는 무엇인가요?",
        "장영실과 함께 만드신 과학 기구 중 가장 자부심 있는 것은 무엇인가요?",
      ],
    },
    {
      id: "yisunsin",
      name: "이순신 장군",
      era: "조선 시대 (임진왜란)",
      description: "한산도 대첩, 거북선 건조 및 23전 23승 전승 신화",
      avatar: "⚔️",
      greeting: "반갑다! 나 이순신이다. 나라와 백성을 지키기 위해 바다로 나아갔던 나의 이야기를 들어보겠느냐?",
      sampleQuestions: [
        "거북선은 어떤 구조로 만들어졌나요?",
        "12척의 배로 명량해전에서 이길 수 있었던 마음가짐은 무엇이었나요?",
        "학익진 전술은 어떻게 고안하셨나요?",
      ],
    },
    {
      id: "yugwansun",
      name: "유관순 열사",
      era: "일제강점기 (3·1 운동)",
      description: "아우내 장터 만세 운동 주도 및 독립운동가",
      avatar: "🇰🇷",
      greeting: "안녕하세요! 대한독립 만세를 목놓아 외쳤던 유관순입니다. 우리 나라의 자주독립에 대해 대화해 볼까요?",
      sampleQuestions: [
        "아우내 장터에서 만세 운동을 준비하실 때 두렵지는 않으셨나요?",
        "초등학교 5~6학년 학생들에게 전하고 싶은 말씀이 있으신가요?",
      ],
    },
    {
      id: "jeongyakyong",
      name: "다산 정약용",
      era: "조선 후기 (실학자)",
      description: "거중기 발명, 수원 화성 건축 및 목민심서 저술",
      avatar: "📜",
      greeting: "반갑네! 실학으로 백성의 삶을 이롭게 하고자 노력한 다산 정약용이라네.",
      sampleQuestions: [
        "거중기는 어떤 도르래 원리로 수원 화성을 쉽게 쌓게 해주었나요?",
        "목민심서에서 가장 강조하신 말씀은 무엇인가요?",
      ],
    },
  ];

  const [selectedFigure, setSelectedFigure] = useState<HistoricalFigure>(figures[0]);
  const [messages, setMessages] = useState<PersonaMessage[]>([
    {
      id: "init",
      sender: "persona",
      text: figures[0].greeting,
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputQuestion, setInputQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Counselor state
  const [worryTopic, setWorryTopic] = useState("친구 관계");
  const [worryText, setWorryText] = useState("");
  const [counselorReply, setCounselorReply] = useState<string | null>(null);
  const [isCounseling, setIsCounseling] = useState(false);

  const handleSelectFigure = (fig: HistoricalFigure) => {
    setSelectedFigure(fig);
    setMessages([
      {
        id: Date.now().toString(),
        sender: "persona",
        text: fig.greeting,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleSendInterviewQuestion = async (qText: string) => {
    if (!qText.trim()) return;

    const userMsg: PersonaMessage = {
      id: Date.now().toString(),
      sender: "student",
      text: qText,
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion("");
    setIsLoading(true);

    const systemInstruction = `당신은 대한민국 역사 인물 [${selectedFigure.name}]의 AI 페르소나입니다.
초등학교 5~6학년 학생의 질문에 답변하세요.
- 말투: 인물의 역사적 신분과 특징에 맞는 1인칭 화법 (예: 세종대왕은 하오체/하소서체, 이순신은 엄숙하지만 인자한 장군의 말투).
- 내용을 역사적 사실에 부합하게 설명하고 초등 5~6학년 눈높이에 맞추어 교훈적이고 다정하게 전달하세요.`;

    try {
      const reply = await callGeminiApi({
        action: "history_interview",
        prompt: `[학생의 질문]\n${qText}`,
        systemInstruction,
      });

      const personaMsg: PersonaMessage = {
        id: (Date.now() + 1).toString(),
        sender: "persona",
        text: reply,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, personaMsg]);
    } catch (err: any) {
      console.error(err);
      onShowToast("인터뷰 답변 생성 중 오류가 발생했습니다.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCounseling = async () => {
    if (!worryText.trim()) {
      onShowToast("고민 내용을 작성해 주세요!", "error");
      return;
    }

    setIsCounseling(true);
    setCounselorReply(null);

    const systemInstruction = `당신은 초등학교 5~6학년 학생들을 위한 따뜻하고 공감 능력이 뛰어난 AI 상담 선생님입니다.
주제: [${worryTopic}]

답변 구성:
1. 💖 따뜻한 공감과 위로 ("많이 힘들었겠구나", "그런 고민을 하다니 참 기특해요")
2. 💡 실천 가능한 구체적 솔루션 2~3가지 (친구와의 대화법, 마음 다스리기 등)
3. 🌟 격려의 명언 한 줄`;

    try {
      const reply = await callGeminiApi({
        action: "counselor",
        prompt: `[고민 유형: ${worryTopic}]\n${worryText}`,
        systemInstruction,
      });

      setCounselorReply(reply);
      onShowToast("AI 상담 선생님의 조언이 도착했습니다! 💌", "success");
    } catch (err: any) {
      console.error(err);
      onShowToast("상담 답변 생성 중 오류가 발생했습니다.", "error");
    } finally {
      setIsCounseling(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-100 via-blue-100 to-indigo-50 p-6 rounded-3xl border-2 border-sky-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-500 text-white rounded-2xl shadow-md shadow-sky-200">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-sky-950">
              사회·도덕 AI 인물 대화 & 고민상담소 🏛️
            </h2>
            <p className="text-sm text-sky-800">
              초등 5~6학년 사회 교과 역사 인물과의 1:1 인터뷰 & 다정한 고민 상담
            </p>
          </div>
        </div>

        {/* Sub-tab buttons */}
        <div className="bg-white/80 backdrop-blur p-1 rounded-2xl border border-sky-200 flex items-center">
          <button
            onClick={() => setSubTab("history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === "history" ? "bg-sky-500 text-white shadow-xs" : "text-sky-800 hover:bg-sky-50"
            }`}
          >
            🏛️ 역사 인물 인터뷰
          </button>
          <button
            onClick={() => setSubTab("counselor")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === "counselor" ? "bg-sky-500 text-white shadow-xs" : "text-sky-800 hover:bg-sky-50"
            }`}
          >
            💖 학급 고민상담소
          </button>
        </div>
      </div>

      {subTab === "history" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Historical Figures Selector */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-extrabold text-gray-800 text-sm">인터뷰할 역사 인물 선택</h3>
            <div className="space-y-2">
              {figures.map((fig) => (
                <button
                  key={fig.id}
                  onClick={() => handleSelectFigure(fig)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition flex items-center gap-3 ${
                    selectedFigure.id === fig.id
                      ? "border-sky-500 bg-sky-50/70 shadow-xs"
                      : "border-gray-100 bg-white hover:border-sky-200"
                  }`}
                >
                  <span className="text-3xl">{fig.avatar}</span>
                  <div>
                    <span className="font-black text-sm text-gray-900 block">{fig.name}</span>
                    <span className="text-xs text-sky-600 font-bold block">{fig.era}</span>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">{fig.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-8 bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col h-[520px] justify-between">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${
                    m.sender === "student" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center shrink-0 font-bold text-sm">
                    {m.sender === "student" ? "👦" : selectedFigure.avatar}
                  </div>
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      m.sender === "student"
                        ? "bg-sky-500 text-white rounded-tr-none font-medium"
                        : "bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <span className="text-[10px] opacity-60 block text-right mt-1">{m.timestamp}</span>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-sky-600 font-bold p-3 bg-sky-50 rounded-2xl w-fit">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>{selectedFigure.name} 님께서 답변을 생각하고 계십니다...</span>
                </div>
              )}
            </div>

            {/* Sample Questions Bar & Input */}
            <div className="pt-4 border-t border-gray-100 space-y-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-xs font-bold text-gray-400 shrink-0">추천 질문:</span>
                {selectedFigure.sampleQuestions.map((sq, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendInterviewQuestion(sq)}
                    className="px-3 py-1 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-medium border border-sky-200 whitespace-nowrap transition shrink-0"
                  >
                    {sq}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputQuestion}
                  onChange={(e) => setInputQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendInterviewQuestion(inputQuestion)}
                  placeholder={`${selectedFigure.name} 님께 물어보고 싶은 질문을 적어보세요.`}
                  className="flex-1 px-4 py-3 rounded-2xl border-2 border-gray-200 outline-none focus:border-sky-400 text-xs sm:text-sm"
                />
                <button
                  onClick={() => handleSendInterviewQuestion(inputQuestion)}
                  disabled={isLoading}
                  className="px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md transition flex items-center justify-center shrink-0 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Sub-tab 2: Counselor */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm space-y-4">
            <h3 className="font-extrabold text-gray-800 text-base flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-sky-500" />
              나의 고민 이야기하기 💌
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">고민 분류</label>
              <div className="flex flex-wrap gap-2">
                {["친구 관계", "성적/학업", "선생님/부모님", "나의 습관/성격", "진로/꿈"].map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setWorryTopic(topic)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      worryTopic === topic ? "bg-sky-500 text-white" : "bg-sky-50 text-sky-800 hover:bg-sky-100"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">고민 내용</label>
              <textarea
                value={worryText}
                onChange={(e) => setWorryText(e.target.value)}
                placeholder="어떤 점이 고민인가요? 비밀은 철저히 보장되니 솔직하게 적어주세요."
                rows={7}
                className="w-full p-4 rounded-2xl border-2 border-gray-200 outline-none focus:border-sky-400 text-xs sm:text-sm leading-relaxed"
              />
            </div>

            <button
              onClick={handleCounseling}
              disabled={isCounseling}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white font-black text-sm shadow-md shadow-sky-200 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isCounseling ? (
                <>
                  <Sparkles className="w-5 h-5 animate-spin" />
                  <span>AI 상담 선생님이 마음을 담아 답변 중...</span>
                </>
              ) : (
                <>
                  <HeartHandshake className="w-5 h-5" />
                  <span>AI 상담 선생님께 조언 구하기</span>
                </>
              )}
            </button>
          </div>

          {/* Reply Display */}
          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm flex flex-col justify-between min-h-[380px]">
            {counselorReply ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center gap-2 text-sky-600 font-bold border-b pb-3">
                  <HeartHandshake className="w-6 h-6" />
                  <span>AI 상담 선생님의 편지</span>
                </div>
                <div className="p-4 bg-sky-50/70 rounded-2xl border border-sky-100 text-xs sm:text-sm leading-relaxed text-gray-800 whitespace-pre-line font-sans">
                  {counselorReply}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-12 space-y-3">
                <HeartHandshake className="w-16 h-16 text-sky-200" />
                <p className="text-sm font-medium">
                  왼쪽에 고민을 적고 상담 버튼을 누르면
                  <br />
                  AI 선생님의 다정한 조언과 따뜻한 명언이 여기에 전달됩니다.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
