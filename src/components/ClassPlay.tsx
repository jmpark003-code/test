import React, { useState } from "react";
import { Gamepad2, Sparkles, Users, Clock, ShieldAlert, Lightbulb, Play, RefreshCw, CheckCircle2 } from "lucide-react";
import { callGeminiApi } from "../lib/geminiApi";

interface GameCard {
  title: string;
  summary: string;
  place: string;
  players: string;
  time: string;
  prep: string;
  rules: string[];
  safetyTips: string;
  teacherTip: string;
}

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const ClassPlay: React.FC<Props> = ({ onShowToast }) => {
  const [location, setLocation] = useState("교실");
  const [players, setPlayers] = useState("학급 전체");
  const [noiseLevel, setNoiseLevel] = useState("보통");
  const [prep, setPrep] = useState("준비물 없음");
  const [customReq, setCustomReq] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameCard | null>(null);

  const presetGames: GameCard[] = [
    {
      title: "텔레파시 이구동성 (모둠 협동)",
      summary: "모둠원 4명이 한 마음 한 뜻으로 동시에 같은 단어를 외치는 인기 협동 게임!",
      place: "교실",
      players: "4~6인 모둠",
      time: "15분",
      prep: "없음 (제시어 카드)",
      rules: [
        "선생님이 두 가지 선택지 제시어를 줍니다 (예: 짜장 vs 짬뽕, 산 vs 바다).",
        "하나 둘 셋 신호에 맞춰 모둠원 전체가 자기가 선택한 단어를 크게 외칩니다.",
        "모둠원 전원이 똑같은 단어를 외치면 1점 획득!",
        "가장 많은 텔레파시 점수를 얻은 모둠이 우승합니다.",
      ],
      safetyTips: "큰 소리를 지르지 않고 단어만 명확히 외치도록 지도합니다.",
      teacherTip: "초등 5-6학년 교과서 단어나 역사 인물 이름을 제시어로 활용하면 학습 효과도 배가됩니다!",
    },
    {
      title: "자리 이동 라이어 게임 (초등 눈높이)",
      summary: "제시어를 혼자만 모르는 '라이어'를 찾아내는 스릴 만점 추리 협동 놀이!",
      place: "교실",
      players: "학급 전체",
      time: "20분",
      prep: "종이와 펜",
      rules: [
        "모든 학생에게 카드를 지급하며, 1명의 카드에는 '라이어'라고 적혀 있습니다.",
        "나머지 학생들의 카드에는 동일한 단어(예: '독도', '세종대왕')가 적혀 있습니다.",
        "돌아가며 제시어에 대해 직접적이지 않게 한 문장씩 힌트를 설명합니다.",
        "라이어는 모르는 척 네이티브처럼 맞춰서 힌트를 연기합니다.",
        "지목 투표를 통해 라이어를 찾아냅니다.",
      ],
      safetyTips: "친구를 지나치게 몰아세우지 않고 즐겁게 추리하도록 분위기를 조성합니다.",
      teacherTip: "사회/과학 교과 단어로 제시어를 구성하면 복습용 놀이로 최고입니다.",
    },
    {
      title: "신문지발자국 빙하 탈출",
      summary: "지구온난화 빙하가 줄어드는 상황에서 모둠원 모두가 신문지 위에 발을 딛는 협동 놀이!",
      place: "교실/강당",
      players: "모둠별",
      time: "15분",
      prep: "신문지 1장씩",
      rules: [
        "모둠별로 신문지 1장을 바닥에 폅니다.",
        "신호가 울리면 모둠원 전체가 신문지 밖으로 발이 떨어지지 않게 10초간 버팁니다.",
        "성공하면 신문지를 반으로 접어 크기를 줄입니다.",
        "가장 작게 접힌 신문지 위에서 서로 업어주고 꼭 안아주며 버틴 모둠이 우승!",
      ],
      safetyTips: "신발을 벗거나 안전한 양말/체육화를 착용하여 미끄러짐을 방지합니다.",
      teacherTip: "환경 교육(지구온난화와 북극곰 빙하) 주제와 연계하여 지도해 보세요.",
    },
  ];

  const handleAiRecommend = async () => {
    setIsLoading(true);

    const systemInstruction = `당신은 초등학교 5~6학년 학급 경영 및 교실 놀이 전문가입니다.
조건: [장소: ${location}, 인원: ${players}, 소음수준: ${noiseLevel}, 준비물: ${prep}, 기타요청: ${customReq || "없음"}]
초등 고학년 학생들이 적극적으로 참여하고 학급 단합을 도모할 수 있는 신선한 교실 놀이 1개를 아래 JSON 형식으로 추천하세요.

JSON 응답 형식:
{
  "title": "놀이 제목",
  "summary": "재미있는 한 줄 요약",
  "place": "${location}",
  "players": "${players}",
  "time": "추천 소요시간 (예: 15분)",
  "prep": "${prep}",
  "rules": [
    "규칙 1단계 설명",
    "규칙 2단계 설명",
    "규칙 3단계 설명"
  ],
  "safetyTips": "안전 및 소음 관리 주의사항",
  "teacherTip": "담임 선생님을 위한 학급 운영 꿀팁"
}`;

    const prompt = `초등 5-6학년 맞춤 교실 협동 놀이를 추천해 주세요.`;

    try {
      const rawResult = await callGeminiApi({
        action: "class_play",
        prompt,
        systemInstruction,
        isJson: true,
      });

      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("놀이 데이터를 해석하지 못했습니다.");
      }

      const parsed: GameCard = JSON.parse(jsonMatch[0]);
      setSelectedGame(parsed);
      onShowToast("새로운 맞춤 교실 놀이가 추천되었습니다! 🎲", "success");
    } catch (err: any) {
      console.error(err);
      onShowToast(err.message || "놀이 추천 중 오류가 발생했습니다.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Card */}
      <div className="bg-gradient-to-r from-emerald-100 via-teal-100 to-green-50 p-6 rounded-3xl border-2 border-emerald-200 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-md shadow-emerald-200">
            <Gamepad2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-emerald-950">
              창체 AI 교실 놀이 추천기 🎲
            </h2>
            <p className="text-sm text-emerald-800">
              초등 5~6학년 맞춤 실내/교실 협동 놀이, 소음·준비물별 필터 검색 및 AI 맞춤 창작 놀이
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Filter & Presets List */}
        <div className="lg:col-span-1 space-y-6">
          {/* AI Filter Box */}
          <div className="bg-white p-5 rounded-3xl border-2 border-gray-100 shadow-sm space-y-3">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              AI 맞춤 놀이 필터 조건
            </h3>

            <div className="space-y-2 text-xs">
              <div>
                <label className="text-gray-600 font-semibold block mb-1">장소</label>
                <div className="flex gap-2">
                  {["교실", "강당/체육관"].map((loc) => (
                    <button
                      key={loc}
                      onClick={() => setLocation(loc)}
                      className={`flex-1 py-1.5 rounded-xl font-bold transition ${
                        location === loc
                          ? "bg-emerald-500 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-gray-600 font-semibold block mb-1">참여 인원</label>
                <div className="flex gap-2">
                  {["학급 전체", "모둠별", "짝꿍과"].map((p) => (
                    <button
                      key={p}
                      onClick={() => setPlayers(p)}
                      className={`flex-1 py-1.5 rounded-xl font-bold transition ${
                        players === p
                          ? "bg-emerald-500 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-gray-600 font-semibold block mb-1">소음 수준</label>
                <div className="flex gap-2">
                  {["잔잔함", "보통", "활발함"].map((n) => (
                    <button
                      key={n}
                      onClick={() => setNoiseLevel(n)}
                      className={`flex-1 py-1.5 rounded-xl font-bold transition ${
                        noiseLevel === n
                          ? "bg-emerald-500 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-gray-600 font-semibold block mb-1">준비물</label>
                <input
                  type="text"
                  value={prep}
                  onChange={(e) => setPrep(e.target.value)}
                  placeholder="예: 없음, 종이, 공 등"
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-gray-600 font-semibold block mb-1">추가 요청사항</label>
                <input
                  type="text"
                  value={customReq}
                  onChange={(e) => setCustomReq(e.target.value)}
                  placeholder="예: 역사 주제 연계, 순발력 놀이"
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <button
              onClick={handleAiRecommend}
              disabled={isLoading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-200 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>맞춤 놀이 구상 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>조건에 맞는 AI 놀이 추천받기</span>
                </>
              )}
            </button>
          </div>

          {/* Presets List */}
          <div className="bg-white p-5 rounded-3xl border-2 border-gray-100 shadow-sm space-y-3">
            <h3 className="font-bold text-gray-800 text-sm">🔥 인기 추천 교실 놀이</h3>
            <div className="space-y-2">
              {presetGames.map((game, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedGame(game)}
                  className={`w-full p-3 rounded-2xl text-left border-2 transition ${
                    selectedGame?.title === game.title
                      ? "border-emerald-500 bg-emerald-50/50 shadow-xs"
                      : "border-gray-100 hover:border-emerald-200 bg-gray-50/50"
                  }`}
                >
                  <p className="font-bold text-xs text-gray-800">{game.title}</p>
                  <p className="text-[11px] text-gray-500 truncate mt-0.5">{game.summary}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Detail Display */}
        <div className="lg:col-span-2">
          {selectedGame ? (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-emerald-100 shadow-sm space-y-6 animate-fade-in">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full inline-block mb-2">
                  추천 교실 놀이
                </span>
                <h3 className="text-2xl font-black text-gray-900">{selectedGame.title}</h3>
                <p className="text-sm text-gray-600 mt-1 font-medium">{selectedGame.summary}</p>
              </div>

              {/* Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100 text-xs">
                <div>
                  <span className="text-gray-400 block font-semibold">📍 장소</span>
                  <span className="font-bold text-emerald-900">{selectedGame.place}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">👥 추천 인원</span>
                  <span className="font-bold text-emerald-900">{selectedGame.players}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">⏱️ 소요 시간</span>
                  <span className="font-bold text-emerald-900">{selectedGame.time}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">🎒 준비물</span>
                  <span className="font-bold text-emerald-900">{selectedGame.prep}</span>
                </div>
              </div>

              {/* Rules */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-gray-800 text-base flex items-center gap-2">
                  <Play className="w-5 h-5 text-emerald-500 fill-emerald-500" />
                  놀이 진행 방법 (규칙)
                </h4>
                <div className="space-y-2">
                  {selectedGame.rules.map((rule, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100 text-xs sm:text-sm">
                      <span className="w-6 h-6 rounded-full bg-emerald-500 text-white font-black text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-gray-800 leading-relaxed font-medium mt-0.5">{rule}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety & Teacher Tip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-xs space-y-1">
                  <h5 className="font-bold text-rose-900 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-500" />
                    안전 및 질서 지도
                  </h5>
                  <p className="text-rose-800 leading-relaxed">{selectedGame.safetyTips}</p>
                </div>

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-1">
                  <h5 className="font-bold text-amber-900 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    담임 선생님 꿀팁
                  </h5>
                  <p className="text-amber-800 leading-relaxed">{selectedGame.teacherTip}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl border-2 border-gray-100 shadow-sm text-center text-gray-400 space-y-3 h-full flex flex-col items-center justify-center min-h-[350px]">
              <Gamepad2 className="w-16 h-16 text-emerald-200" />
              <p className="text-sm font-medium">
                왼쪽에서 원하는 조건을 선택하고 <b>[AI 놀이 추천]</b>을 누르거나
                <br />
                인기 교실 놀이 목록을 클릭해 보세요!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
