"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  PhoneOff,
  MessageSquare,
  Send,
  User,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ChevronLeft,
} from "lucide-react";
import { useWebRTC } from "../hooks/useWebRTC";
import { useAuth } from "@/context/AuthContext";

interface PatientTelehealthRoomProps {
  appointmentId: string;
  patientId?: string;
  patientName?: string;
  patientAvatar?: string;
  serverUrl?: string;
}

export default function PatientTelehealthRoom({
  appointmentId,
  patientId = "guest-patient",
  patientName = "Bệnh nhân",
  patientAvatar,
  serverUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
}: PatientTelehealthRoomProps) {
  const { user } = useAuth();
  const authenticatedPatientId = user?.id || patientId;
  const authenticatedPatientName = user?.fullName || patientName;
  const [step, setStep] = useState<"lobby" | "call" | "finished">("lobby");
  const [appointmentInfo, setAppointmentInfo] = useState<any>(null);
  const [sessionHistory, setSessionHistory] = useState<any>(null);
  const [showHistoryChat, setShowHistoryChat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [inputChat, setInputChat] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const sendingChatRef = useRef(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const {
    localStream,
    remoteStream,
    isPeerInRoom,
    isAudioMuted,
    isVideoOff,
    peerAudioMuted,
    peerVideoOff,
    messages,
    toggleAudio,
    toggleVideo,
    sendMessage,
    startCall,
    leaveRoom,
  } = useWebRTC({
    serverUrl,
    appointmentId,
    userId: authenticatedPatientId,
    userName: authenticatedPatientName,
    userRole: "PATIENT",
    userAvatar: patientAvatar,
    autoStart: false,
    previewMedia: true,
    onCallEnded: () => {
      setStep("finished");
    },
  });

  // Tải thông tin phòng hẹn
  useEffect(() => {
    async function fetchRoom() {
      try {
        setLoading(true);
        const res = await fetch(`${serverUrl}/telehealth/room/${appointmentId}`, { credentials: "include" });
        const json = await res.json();
        if (json.success) {
          setAppointmentInfo(json.data?.data || json.data);
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin phòng tư vấn:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRoom();
  }, [serverUrl, appointmentId]);

  // Tải lịch sử ca khám (chẩn đoán, đơn thuốc, chat) khi kết thúc
  useEffect(() => {
    if (step !== "finished") return;
    async function fetchSession() {
      try {
        const res = await fetch(`${serverUrl}/telehealth/room/${appointmentId}/session`);
        const json = await res.json();
        if (json.success) {
          setSessionHistory(json.data?.data || json.data);
        }
      } catch (err) {
        console.error("Lỗi khi tải kết quả phiên tư vấn:", err);
      }
    }
    fetchSession();
  }, [step, serverUrl, appointmentId]);

  // Gắn stream vào video
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, step]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, step]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputChat.trim() || sendingChatRef.current) return;
    sendingChatRef.current = true;
    setSendingChat(true);
    const submitted = inputChat;
    try {
      await sendMessage(submitted);
      setInputChat(current => current === submitted ? '' : current);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Không gửi được tin nhắn. Vui lòng thử lại.');
    } finally {
      sendingChatRef.current = false;
      setSendingChat(false);
    }
  };

  const handleLeaveCall = () => {
    if (confirm("Bạn có chắc chắn muốn rời khỏi phòng tư vấn?")) {
      leaveRoom();
      setStep("lobby");
    }
  };

  // MÀN HÌNH 1: PHÒNG CHỜ (LOBBY PRE-CHECK)
  if (step === "lobby") {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col justify-between p-4 sm:p-6 font-sans">
        <header className="max-w-4xl mx-auto w-full flex items-center justify-between pb-3 border-b border-slate-200/80">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-emerald-800 font-semibold transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Về trang chủ
          </Link>
          <div className="flex items-center gap-2">
            <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="w-6 h-6 object-contain" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
              VitaCare Clinic • Buồng Tư Vấn Trực Tuyến
            </span>
          </div>
        </header>

        <main className="max-w-4xl mx-auto w-full my-auto py-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Khung xem trước camera */}
          <div className="bg-white border border-slate-200/90 rounded p-4 shadow-xs flex flex-col items-center">
            <div className="w-full aspect-video bg-slate-900 rounded overflow-hidden relative border border-slate-800 shadow-inner flex items-center justify-center">
              {localStream && !isVideoOff ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400 gap-2 p-4 text-center">
                  <VideoOff className="w-8 h-8 text-slate-500" />
                  <span className="text-xs">Camera đang tắt hoặc chưa cấp quyền truy cập</span>
                </div>
              )}

              {/* Nút bật/tắt nhanh thiết bị ở phòng chờ */}
              <div className="absolute bottom-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleAudio}
                  className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm ${
                    isAudioMuted
                      ? "bg-rose-50 border border-rose-300 text-rose-700"
                      : "bg-white/90 border border-slate-200 text-slate-700 hover:bg-white"
                  }`}
                  title={isAudioMuted ? "Bật Mic" : "Tắt Mic"}
                >
                  {isAudioMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-emerald-700" />}
                  <span>{isAudioMuted ? "Mic tắt" : "Mic bật"}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleVideo}
                  className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm ${
                    isVideoOff
                      ? "bg-rose-50 border border-rose-300 text-rose-700"
                      : "bg-white/90 border border-slate-200 text-slate-700 hover:bg-white"
                  }`}
                  title={isVideoOff ? "Bật Camera" : "Tắt Camera"}
                >
                  {isVideoOff ? <VideoOff className="w-3.5 h-3.5" /> : <VideoIcon className="w-3.5 h-3.5 text-emerald-700" />}
                  <span>{isVideoOff ? "Cam tắt" : "Cam bật"}</span>
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2.5 text-center">
              Vui lòng kiểm tra Micro & Camera để bác sĩ trao đổi thuận lợi nhất.
            </p>
          </div>

          {/* Thông tin bác sĩ & Nút Tham gia */}
          <div className="bg-white border border-slate-200/90 rounded p-5 shadow-xs space-y-4">
            <div>
              <span className="text-emerald-700 font-bold tracking-wider text-[11px] uppercase block">
                Thông tin ca khám trực tuyến
              </span>
              <h1 className="mt-1 text-xl font-bold text-slate-900 leading-snug">
                Phòng Khám Từ Xa Với Bác Sĩ Chuyên Khoa
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Mã lịch hẹn: <strong className="text-emerald-800 font-mono">{appointmentInfo?.bookingCode || appointmentId.slice(0, 8)}</strong>
              </p>
            </div>

            {/* Thẻ Bác sĩ */}
            <div className="p-3.5 bg-emerald-50/50 rounded border border-emerald-200/80 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-emerald-100 overflow-hidden shrink-0 flex items-center justify-center text-emerald-800 border border-emerald-300">
                {appointmentInfo?.doctor?.avatarUrl ? (
                  <img
                    src={appointmentInfo.doctor.avatarUrl}
                    alt="Doctor"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Bác sĩ phụ trách tư vấn</p>
                <h3 className="font-bold text-sm text-slate-900">
                  {appointmentInfo?.doctor?.name || "Bác sĩ phụ trách"}
                </h3>
                <p className="text-xs text-emerald-700 font-medium">
                  {appointmentInfo?.doctor?.specialtyName || "Bác sĩ chuyên khoa"}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-1">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Thời gian: {appointmentInfo?.startTime ? `${appointmentInfo.startTime} - ${appointmentInfo.endTime}` : "Theo khung giờ hẹn"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Hệ thống mã hóa bảo mật chuẩn y tế (WebRTC P2P)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                startCall();
                setStep("call");
              }}
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded cursor-pointer transition-colors shadow-xs flex items-center justify-center gap-2 mt-2"
            >
              <span>Vào buồng khám tư vấn ngay</span>
            </button>
          </div>
        </main>

        <footer className="max-w-4xl mx-auto w-full text-center text-xs text-slate-400 pt-2 border-t border-slate-200/60">
          VitaCare Clinic • Nền tảng y tế số & Khám chữa bệnh trực tuyến
        </footer>
      </div>
    );
  }

  // MÀN HÌNH 3: KẾT THÚC CA KHÁM (FINISHED SUMMARY)
  if (step === "finished") {
    const durationMin = sessionHistory?.durationSeconds
      ? Math.floor(sessionHistory.durationSeconds / 60)
      : 0;
    const durationSec = sessionHistory?.durationSeconds
      ? sessionHistory.durationSeconds % 60
      : 0;

    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="max-w-lg w-full bg-white p-6 sm:p-8 rounded border border-slate-200/90 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">Buổi Tư Vấn Đã Hoàn Tất</h2>
            <p className="text-xs text-slate-500 mt-1">
              Kết quả buổi khám đã được bác sĩ lưu vào Hồ sơ bệnh án điện tử của bạn.
            </p>
          </div>

          {/* Thông tin cuộc gọi */}
          <div className="p-3.5 bg-slate-50 rounded border border-slate-200 text-left text-xs space-y-2.5 text-slate-700">
            <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px]">Bác sĩ: </span>
                <strong className="text-slate-900">{sessionHistory?.doctor?.name || appointmentInfo?.doctor?.name || "Bác sĩ phụ trách"}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Thời lượng tư vấn: </span>
                <strong className="text-emerald-700">
                  {durationMin > 0 ? `${durationMin} phút ` : ""}{durationSec} giây
                </strong>
              </div>
            </div>

            {/* Chẩn đoán */}
            {sessionHistory?.diagnosis && (
              <div className="pt-1">
                <span className="text-slate-700 font-semibold block mb-0.5">Chẩn đoán của Bác sĩ:</span>
                <p className="text-slate-800 bg-white p-2.5 rounded border border-slate-200 text-xs whitespace-pre-wrap leading-relaxed">
                  {sessionHistory.diagnosis}
                </p>
              </div>
            )}

            {/* Đơn thuốc */}
            {sessionHistory?.prescriptionNotes && (
              <div className="pt-1">
                <span className="text-slate-700 font-semibold block mb-0.5">Đơn thuốc & Dặn dò điều trị:</span>
                <p className="text-emerald-800 bg-emerald-50/50 p-2.5 rounded border border-emerald-200 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                  {sessionHistory.prescriptionNotes}
                </p>
              </div>
            )}

            {/* Xem lại lịch sử chat */}
            {sessionHistory?.chatMessages && sessionHistory.chatMessages.length > 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowHistoryChat(!showHistoryChat)}
                  className="text-emerald-700 hover:text-emerald-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {showHistoryChat ? "Ẩn tin nhắn đã trao đổi" : `Xem lại tin nhắn trong ca khám (${sessionHistory.chatMessages.length})`}
                </button>

                {showHistoryChat && (
                  <div className="mt-2 max-h-40 overflow-y-auto bg-white p-2.5 rounded border border-slate-200 space-y-1.5">
                    {sessionHistory.chatMessages.map((m: any, idx: number) => (
                      <div key={idx} className="text-xs">
                        <span className="text-slate-500 font-bold">{m.senderName} ({m.senderRole}): </span>
                        <span className="text-slate-800">{m.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-block w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded transition-colors text-center cursor-pointer shadow-xs"
            >
              Về trang chủ VitaCare
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // MÀN HÌNH 2: CUỘC GỌI VIDEO TRỰC TIẾP (CALL VIEW)
  return (
    <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col font-sans select-none overflow-hidden">
      {/* Top Header chuẩn VitaCare */}
      <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0 shadow-xs z-20">
        <div className="flex items-center gap-2.5">
          <img src="/imgs/logo/logo2.png" alt="VitaCare" className="w-7 h-7 object-contain" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-slate-900 text-xs font-bold">
                BS. {appointmentInfo?.doctor?.name || "Bác sĩ phụ trách"}
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1.5 py-0.2 text-[10px] font-medium hidden sm:inline">
                {appointmentInfo?.doctor?.specialtyName || "Chuyên khoa"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-2.5 py-1 rounded text-xs border font-medium flex items-center gap-1.5 ${
              isPeerInRoom
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            <Clock className={`w-3.5 h-3.5 ${isPeerInRoom ? "text-emerald-700" : "text-amber-700"}`} />
            {isPeerInRoom ? "Đang kết nối Bác sĩ" : "Đang chờ Bác sĩ vào..."}
          </span>
        </div>
      </header>

      {/* Main Video Call Area */}
      <div className="flex-1 p-3 flex gap-3 overflow-hidden">
        {/* Main Remote Screen: Bác sĩ */}
        <section className="flex-1 bg-white border border-slate-200/90 rounded shadow-xs p-3 flex flex-col overflow-hidden">
          <div className="flex-1 bg-slate-900 rounded border border-slate-800 relative flex items-center justify-center overflow-hidden min-h-[300px]">
            {remoteStream && !peerVideoOff ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 gap-3 p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">
                    {appointmentInfo?.doctor?.name || "Bác sĩ tư vấn"}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    {isPeerInRoom
                      ? "Bác sĩ đang tạm tắt camera. Âm thanh vẫn hoạt động."
                      : "Đang chờ bác sĩ kết nối vào buồng tư vấn..."}
                  </p>
                </div>
              </div>
            )}

            {/* Doctor Video Status Tag */}
            <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 rounded text-xs text-white border border-slate-700 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-300" />
              <span className="font-semibold">
                BS. {appointmentInfo?.doctor?.name || "Bác sĩ"}
              </span>
              {peerAudioMuted && (
                <span className="text-[10px] bg-rose-950 text-rose-400 px-1.5 py-0.5 rounded border border-rose-800 flex items-center gap-1">
                  <MicOff className="w-3 h-3" /> Đã tắt mic
                </span>
              )}
            </div>

            {/* Patient Local Thumbnail (Picture-in-Picture) */}
            <div className="absolute bottom-3 right-3 w-36 sm:w-44 aspect-4/3 bg-slate-950 rounded border-2 border-white/80 overflow-hidden shadow-xl z-10">
              {localStream && !isVideoOff ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1 bg-slate-900">
                  <VideoOff className="w-4 h-4 text-slate-500" />
                  <span className="text-[10px]">Camera của bạn tắt</span>
                </div>
              )}
              <div className="absolute bottom-1 left-1.5 bg-black/70 px-1.5 py-0.5 rounded text-[10px] text-white">
                Bạn
              </div>
            </div>
          </div>

          {/* Device Controls Bar chuẩn VitaCare */}
          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAudio}
                className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-2 border cursor-pointer transition-colors shadow-2xs ${
                  isAudioMuted
                    ? "bg-rose-50 border-rose-300 text-rose-700"
                    : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {isAudioMuted ? <MicOff className="w-4 h-4 text-rose-700" /> : <Mic className="w-4 h-4 text-emerald-700" />}
                <span>{isAudioMuted ? "Bật Mic" : "Tắt Mic"}</span>
              </button>

              <button
                type="button"
                onClick={toggleVideo}
                className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-2 border cursor-pointer transition-colors shadow-2xs ${
                  isVideoOff
                    ? "bg-rose-50 border-rose-300 text-rose-700"
                    : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {isVideoOff ? <VideoOff className="w-4 h-4 text-rose-700" /> : <VideoIcon className="w-4 h-4 text-emerald-700" />}
                <span>{isVideoOff ? "Bật Cam" : "Tắt Cam"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsChatOpen(!isChatOpen)}
                className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-2 border cursor-pointer transition-colors shadow-2xs ${
                  isChatOpen
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Tin nhắn</span>
                {messages.length > 0 && !isChatOpen && (
                  <span className="w-4 h-4 bg-emerald-700 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                    {messages.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleLeaveCall}
                className="px-3 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold rounded cursor-pointer transition-colors shadow-xs flex items-center gap-1.5"
                title="Rời phòng tư vấn"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Rời phòng</span>
              </button>
            </div>
          </div>
        </section>

        {/* Slide-out Live Chat Drawer */}
        {isChatOpen && (
          <aside className="w-80 sm:w-96 bg-white border border-slate-200/90 rounded shadow-xs flex flex-col shrink-0 overflow-hidden">
            <div className="h-11 px-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-700" /> Trò chuyện với Bác sĩ
              </span>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/50">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                  Chưa có tin nhắn nào.
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isMe = msg.senderRole === "PATIENT";
                  return (
                    <div
                      key={index}
                      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                      <span className="text-[10px] text-slate-400 mb-0.5">
                        {isMe ? "Bạn" : msg.senderName}
                      </span>
                      <div
                        className={`max-w-[85%] px-3 py-1.5 rounded text-xs shadow-2xs leading-relaxed ${
                          isMe
                            ? "bg-emerald-700 text-white rounded-br-none"
                            : "bg-white text-slate-800 border border-slate-200 rounded-bl-none"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            <form onSubmit={handleSendChatMessage} className="p-2.5 bg-white border-t border-slate-200 flex gap-2">
              <input
                type="text"
                value={inputChat}
                onChange={(e) => setInputChat(e.target.value)}
                placeholder="Nhắn tin với bác sĩ..."
                className="flex-1 bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-700"
              />
              <button
                type="submit"
                disabled={sendingChat || !inputChat.trim()}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded cursor-pointer disabled:opacity-50 transition-colors shadow-2xs"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
