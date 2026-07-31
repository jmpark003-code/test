import React, { useState } from "react";
import { Music, Play, Pause, Heart, Sparkles, Send, CheckCircle2, ShieldCheck, AlertCircle, Trash2, ListMusic } from "lucide-react";
import { callGeminiApi } from "../lib/geminiApi";
import { sendToGAS } from "../lib/gasApi";
import { SongRequest } from "../types";

interface Props {
  onShowToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const Jukebox: React.FC<Props> = ({ onShowToast }) => {
  const [studentName, setStudentName] = useState("");
  const [songTitle, setSongTitle] = useState("");
  const [singer, setSinger] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);

  const [playlist, setPlaylist] = useState<SongRequest[]>([
    {
      id: "1",
      studentName: "김민준",
      songTitle: "신호등",
      singer: "이무진",
      reason: "신나고 희망찬 노래라서 쉬는 시간에 들으면 신나요!",
      isApproved: true,
      aiSafetyNote: "전체관람가 / 초등학생 희망곡 적합",
      likes: 12,
      createdAt: "10:15 AM",
    },
    {
      id: "2",
      studentName: "박서연",
      songTitle: "Super Shy",
      singer: "NewJeans",
      reason: "친구들과 댄스 동작 따라하기 좋은 씬나는 곡이에요.",
      isApproved: true,
      aiSafetyNote: "전체관람가 / 학급 인기 음악",
      likes: 9,
      createdAt: "10:20 AM",
    },
    {
      id: "3",
      studentName: "최현우",
      songTitle: "Dynamite",
      singer: "BTS",
      reason: "영어 가사도 배우고 신나게 쉬는시간을 보낼 수 있어요.",
      isApproved: true,
      aiSafetyNote: "전체관람가 / 글로벌 인기 곡",
      likes: 15,
      createdAt: "10:22 AM",
    },
  ]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !songTitle.trim() || !singer.trim()) {
      onShowToast("이름, 노래 제목, 가수를 모두 입력해 주세요!", "error");
      return;
    }

    setIsSubmitting(true);

    const systemInstruction = `당신은 초등학교 쉬는 시간 신청곡 심사 AI 도우미입니다.
신청곡 [노래제목: ${songTitle}, 가수: ${singer}]이 초등학교 교육 환경 및 5~6학년 학생들에게 유해하거나 부적절한 요소(비속어, 과도한 폭력성/성적 가사 등)가 있는지 검증하고 결과를 JSON으로 응답하세요.

JSON 응답 형식:
{
  "isApproved": true 또 또는 false,
  "aiSafetyNote": "초등학생 관람 적합성에 대한 한 줄 검증 결과 (예: '전체관람가 / 건전한 가요')"
}`;

    try {
      const rawResult = await callGeminiApi({
        action: "jukebox_safety",
        prompt: `노래: ${songTitle} - ${singer}`,
        systemInstruction,
        isJson: true,
      });

      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      let isApproved = true;
      let aiSafetyNote = "전체관람가 / 초등 적합 곡";

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        isApproved = parsed.isApproved;
        aiSafetyNote = parsed.aiSafetyNote;
      }

      const newSong: SongRequest = {
        id: Date.now().toString(),
        studentName,
        songTitle,
        singer,
        reason: reason || "신나는 쉬는 시간을 위해 신청했어요!",
        isApproved,
        aiSafetyNote,
        likes: 1,
        createdAt: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      };

      setPlaylist((prev) => [newSong, ...prev]);

      // Post to GAS
      await sendToGAS("신청곡_접수", {
        studentName,
        songTitle,
        singer,
        reason,
        aiSafetyNote,
      });

      onShowToast("신청곡이 Jukebox 플레이리스트에 등록되었습니다! 🎵", "success");
      setSongTitle("");
      setSinger("");
      setReason("");
    } catch (err: any) {
      console.error(err);
      onShowToast("신청곡 검증 중 오류가 발생했습니다.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = (id: string) => {
    setPlaylist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, likes: item.likes + 1 } : item))
    );
  };

  const handleDelete = (id: string) => {
    setPlaylist((prev) => prev.filter((item) => item.id !== id));
    onShowToast("신청곡이 삭제되었습니다.", "info");
  };

  const currentSong = playlist[currentSongIndex] || playlist[0];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-100 via-indigo-100 to-pink-50 p-6 rounded-3xl border-2 border-purple-200 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500 text-white rounded-2xl shadow-md shadow-purple-200">
            <Music className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-purple-950">
              쉬는 시간 희망 신청곡 Jukebox 🎵
            </h2>
            <p className="text-sm text-purple-800">
              우리 반 희망 곡 신청 & AI 초등 관람가 유해성 자동 검토 Jukebox
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Song Request */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-800 text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            신청곡 보내기 🎧
          </h3>

          <form onSubmit={handleSubmitRequest} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">학생 이름</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="예: 김민준"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold outline-none focus:border-purple-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">노래 제목</label>
              <input
                type="text"
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="예: 신호등"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold outline-none focus:border-purple-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">가수 이름</label>
              <input
                type="text"
                value={singer}
                onChange={(e) => setSinger(e.target.value)}
                placeholder="예: 이무진"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold outline-none focus:border-purple-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">신청 이유</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="친구들과 같이 듣고 싶은 이유를 적어주세요!"
                rows={3}
                className="w-full p-3 rounded-xl border border-gray-200 text-xs sm:text-sm outline-none focus:border-purple-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-black text-sm shadow-md shadow-purple-200 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>AI 관람가 검증 중...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Jukebox 플레이리스트에 신청하기</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Player & Playlist */}
        <div className="lg:col-span-7 space-y-6">
          {/* Player Visualizer Screen */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden border-4 border-slate-800">
            {/* Background Glow */}
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl" />

            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="bg-purple-500/30 text-purple-300 text-xs px-3 py-1 rounded-full font-mono border border-purple-400/30">
                CLASSROOM JUKEBOX PLAYER
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {playlist.length} SONGS IN QUEUE
              </span>
            </div>

            {currentSong ? (
              <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
                {/* Disk Album Art */}
                <div className={`w-28 h-28 rounded-full bg-gradient-to-tr from-purple-600 via-pink-500 to-indigo-500 p-1 shadow-2xl shrink-0 flex items-center justify-center ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: "8s" }}>
                  <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center">
                    <Music className="w-5 h-5 text-purple-400" />
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left space-y-1">
                  <h4 className="text-xl font-black text-white truncate">{currentSong.songTitle}</h4>
                  <p className="text-sm font-bold text-purple-300">{currentSong.singer}</p>
                  <p className="text-xs text-slate-400">신청자: {currentSong.studentName} 학생</p>
                  {currentSong.aiSafetyNote && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800/50 mt-1">
                      <ShieldCheck className="w-3 h-3" /> {currentSong.aiSafetyNote}
                    </span>
                  )}
                </div>

                {/* Play Toggle */}
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-14 h-14 rounded-full bg-purple-500 hover:bg-purple-400 text-white flex items-center justify-center shadow-lg shadow-purple-500/30 transition shrink-0"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                </button>
              </div>
            ) : (
              <p className="text-center text-slate-400 text-sm py-8">신청곡이 아직 없습니다.</p>
            )}

            {/* Equalizer Bar effect */}
            <div className="flex items-end justify-center gap-1 h-8 mt-6 pt-2 border-t border-slate-800">
              {[40, 70, 30, 90, 60, 100, 40, 80, 50, 90, 30, 70, 100, 50].map((h, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-t bg-purple-400 transition-all duration-300 ${isPlaying ? "animate-pulse" : "opacity-30"}`}
                  style={{ height: isPlaying ? `${Math.floor(Math.random() * 80) + 20}%` : `${h}%` }}
                />
              ))}
            </div>
          </div>

          {/* Playlist */}
          <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-800 text-base flex items-center gap-2">
                <ListMusic className="w-5 h-5 text-indigo-500" />
                대기 중인 신청곡 리스트
              </h3>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {playlist.map((song, idx) => (
                <div
                  key={song.id}
                  className={`p-4 rounded-2xl border-2 transition flex items-center justify-between gap-3 ${
                    currentSongIndex === idx
                      ? "border-purple-400 bg-purple-50/50 shadow-xs"
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <button
                      onClick={() => {
                        setCurrentSongIndex(idx);
                        setIsPlaying(true);
                      }}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        currentSongIndex === idx
                          ? "bg-purple-500 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {idx + 1}
                    </button>

                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-gray-900 truncate">{song.songTitle}</span>
                        <span className="text-xs font-semibold text-gray-500 truncate">- {song.singer}</span>
                      </div>
                      <p className="text-xs text-gray-400 truncate">
                        신청: {song.studentName} ({song.reason})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleLike(song.id)}
                      className="px-2.5 py-1 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />
                      <span>{song.likes}</span>
                    </button>

                    <button
                      onClick={() => handleDelete(song.id)}
                      className="p-1.5 rounded-lg text-gray-300 hover:text-rose-500 transition"
                      title="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
