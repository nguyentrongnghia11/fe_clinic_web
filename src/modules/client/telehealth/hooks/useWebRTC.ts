"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { getSocketTokenAction } from "@/modules/auth/common/actions/auth.actions";

export interface ChatMessage {
  id?: string;
  senderId: string;
  senderName: string;
  senderRole: "DOCTOR" | "PATIENT";
  text: string;
  timestamp: string;
}

function mergeChatMessages(...groups: ChatMessage[][]): ChatMessage[] {
  const unique = new Map<string, ChatMessage>();
  for (const message of groups.flat()) {
    unique.set(message.id || JSON.stringify([message.senderId, message.timestamp, message.text]), message);
  }
  return [...unique.values()];
}

export interface UseWebRTCOptions {
  serverUrl: string;
  appointmentId: string;
  userId: string;
  userName: string;
  userRole: "DOCTOR" | "PATIENT";
  userAvatar?: string;
  onCallEnded?: () => void;
  autoStart?: boolean;
  previewMedia?: boolean;
}

export function useWebRTC({
  serverUrl,
  appointmentId,
  userId,
  userName,
  userRole,
  userAvatar,
  onCallEnded,
  autoStart = true,
  previewMedia = false,
}: UseWebRTCOptions) {
  const [started, setStarted] = useState(autoStart);
  const [mediaEnabled, setMediaEnabled] = useState(autoStart || previewMedia);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isPeerInRoom, setIsPeerInRoom] = useState(false);
  const [peerInfo, setPeerInfo] = useState<any>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [peerAudioMuted, setPeerAudioMuted] = useState(false);
  const [peerVideoOff, setPeerVideoOff] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "connecting" | "waiting_peer" | "connected" | "disconnected"
  >("idle");

  const socketRef = useRef<Socket | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const targetSocketIdRef = useRef<string | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const onCallEndedRef = useRef(onCallEnded);

  useEffect(() => {
    onCallEndedRef.current = onCallEnded;
  }, [onCallEnded]);

  const iceServers: RTCConfiguration = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" },
    ],
  };

  // Khởi tạo PeerConnection
  const createPeerConnection = useCallback(() => {
    if (peerConnectionRef.current && peerConnectionRef.current.signalingState !== "closed") {
      return peerConnectionRef.current;
    }

    const pc = new RTCPeerConnection(iceServers);

    // Gắn local stream tracks vào peer connection
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });
    }

    // Bắt track từ peer đối diện
    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    // Khi tìm được ICE candidate cục bộ -> gửi sang peer
    pc.onicecandidate = (event) => {
      if (event.candidate && targetSocketIdRef.current && socketRef.current) {
        socketRef.current.emit("webrtc:signal", {
          appointmentId,
          targetSocketId: targetSocketIdRef.current,
          signalData: { type: "candidate", candidate: event.candidate },
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
        setConnectionStatus("connected");
      } else if (pc.iceConnectionState === "disconnected" || pc.iceConnectionState === "failed") {
        setConnectionStatus("disconnected");
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, [localStream, appointmentId]);

  // Gửi SDP Offer
  const sendOffer = useCallback(async (targetSocketId: string) => {
    const pc = createPeerConnection();
    targetSocketIdRef.current = targetSocketId;

    try {
      if (pc.signalingState === "closed") return;
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socketRef.current?.emit("webrtc:signal", {
        appointmentId,
        targetSocketId,
        signalData: { type: "offer", sdp: offer },
      });
    } catch (err) {
      console.error("Failed to create WebRTC offer:", err);
    }
  }, [createPeerConnection, appointmentId]);

  // Nhận SDP Offer và gửi Answer
  const handleReceiveOffer = useCallback(async (senderSocketId: string, offer: RTCSessionDescriptionInit) => {
    targetSocketIdRef.current = senderSocketId;
    const pc = createPeerConnection();

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      for (const candidate of pendingCandidatesRef.current.splice(0)) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketRef.current?.emit("webrtc:signal", {
        appointmentId,
        targetSocketId: senderSocketId,
        signalData: { type: "answer", sdp: answer },
      });
    } catch (err) {
      console.error("Failed to handle WebRTC offer and send answer:", err);
    }
  }, [createPeerConnection, appointmentId]);

  // Nhận SDP Answer
  const handleReceiveAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    if (peerConnectionRef.current) {
      try {
        await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
        for (const candidate of pendingCandidatesRef.current.splice(0)) {
          await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch (err) {
        console.error("Failed to set remote description on answer:", err);
      }
    }
  }, []);

  // Nhận ICE Candidate
  const handleReceiveCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    const pc = peerConnectionRef.current;
    if (pc?.remoteDescription) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error("Failed to add ICE candidate:", err);
      }
    } else {
      pendingCandidatesRef.current.push(candidate);
    }
  }, []);

  // 1. Xin quyền và lấy Local Media Stream (Camera + Mic)
  useEffect(() => {
    let mounted = true;
    let acquiredStream: MediaStream | null = null;
    if (!mediaEnabled) return;

    async function initLocalStream() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });

        acquiredStream = stream;
        if (mounted) setLocalStream(stream);
        else stream.getTracks().forEach((track) => track.stop());
      } catch (err) {
        console.error("Error accessing camera/microphone:", err);
      }
    }

    initLocalStream();

    return () => {
      mounted = false;
      acquiredStream?.getTracks().forEach((track) => track.stop());
    };
  }, [mediaEnabled]);

  // 2. Kết nối Socket.IO Signaling Server
  useEffect(() => {
    if (!started || !localStream) return;
    setMessages([]);
    let cancelled = false;
    let activeSocket: Socket | null = null;

    setConnectionStatus("connecting");
    const socketBase = serverUrl.replace(/\/api\/v\d+\/?$/, "");

    void getSocketTokenAction()
      .catch(() => null)
      .then((token) => {
        if (cancelled) return;
        const socket = io(`${socketBase}/telehealth`, {
          transports: ["websocket"],
          withCredentials: true,
          ...(token ? { auth: { token } } : {}),
        });
        activeSocket = socket;
        socketRef.current = socket;

        socket.on("connect_error", (err) => {
          console.error("Socket telehealth connect error:", err.message);
        });

        socket.on("connect", () => {
          setIsConnected(true);
          // Tham gia phòng tư vấn
          socket.emit("join:telehealth-room", {
            appointmentId,
            userId,
            name: userName,
            role: userRole,
            avatarUrl: userAvatar,
          });
        });

        socket.on("telehealth:joined-success", (data) => {
          setMessages(previous => mergeChatMessages(data.messages || [], previous));
          if (data.otherPeer) {
            setIsPeerInRoom(true);
            setPeerInfo(data.otherPeer);
            targetSocketIdRef.current = data.otherPeer.socketId;

            // Nếu mình là DOCTOR và đã có bệnh nhân trong phòng -> chủ động gửi offer
            if (userRole === "DOCTOR") {
              sendOffer(data.otherPeer.socketId);
            }
          } else {
            setConnectionStatus("waiting_peer");
          }
        });

        socket.on("telehealth:peer-joined", (data) => {
          setIsPeerInRoom(true);
          setPeerInfo(data.newPeer);
          targetSocketIdRef.current = data.newPeer.socketId;

          // Người mới vào: nếu mình là DOCTOR, gửi offer cho người mới
          if (userRole === "DOCTOR") {
            sendOffer(data.newPeer.socketId);
          }
        });

        socket.on("telehealth:peer-left", () => {
          setIsPeerInRoom(false);
          setRemoteStream(null);
          setConnectionStatus("waiting_peer");
          if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
          }
        });

        socket.on("webrtc:signal", (payload) => {
          const { senderSocketId, signalData } = payload;
          if (signalData.type === "offer") {
            handleReceiveOffer(senderSocketId, signalData.sdp);
          } else if (signalData.type === "answer") {
            handleReceiveAnswer(signalData.sdp);
          } else if (signalData.type === "candidate") {
            handleReceiveCandidate(signalData.candidate);
          }
        });

        socket.on("telehealth:peer-media-toggled", (data) => {
          if (typeof data.isAudioMuted === "boolean") setPeerAudioMuted(data.isAudioMuted);
          if (typeof data.isVideoOff === "boolean") setPeerVideoOff(data.isVideoOff);
        });

        socket.on("telehealth:new-chat", (msg: ChatMessage) => {
          setMessages((prev) => mergeChatMessages(prev, [msg]));
        });

        const closeLocalCall = () => {
          socket.disconnect();
          localStream?.getTracks().forEach((track) => track.stop());
          if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
          }
          setLocalStream(null);
          setRemoteStream(null);
          setIsPeerInRoom(false);
          setIsConnected(false);
        };

        socket.on("telehealth:call-ended", () => {
          closeLocalCall();
          setMediaEnabled(false);
          setConnectionStatus("disconnected");
          onCallEndedRef.current?.();
        });
      });

    return () => {
      cancelled = true;
      activeSocket?.disconnect();
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }
      pendingCandidatesRef.current = [];
    };
  }, [
    serverUrl,
    appointmentId,
    userId,
    userName,
    userRole,
    userAvatar,
    started,
    localStream,
    sendOffer,
    handleReceiveOffer,
    handleReceiveAnswer,
    handleReceiveCandidate,
  ]);

  const startCall = useCallback(() => {
    setMediaEnabled(true);
    setStarted(true);
  }, []);

  const leaveRoom = useCallback(() => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    setStarted(false);
    setMediaEnabled(previewMedia);
    if (!previewMedia) {
      localStream?.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    setRemoteStream(null);
    setIsPeerInRoom(false);
    setIsConnected(false);
    setConnectionStatus("idle");
  }, [localStream, previewMedia]);

  // Bật / Tắt Mic
  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        const nextState = !audioTrack.enabled;
        audioTrack.enabled = nextState;
        setIsAudioMuted(!nextState);

        socketRef.current?.emit("telehealth:toggle-media", {
          appointmentId,
          isAudioMuted: !nextState,
        });
      }
    }
  }, [localStream, appointmentId]);

  // Bật / Tắt Camera
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        const nextState = !videoTrack.enabled;
        videoTrack.enabled = nextState;
        setIsVideoOff(!nextState);

        socketRef.current?.emit("telehealth:toggle-media", {
          appointmentId,
          isVideoOff: !nextState,
        });
      }
    }
  }, [localStream, appointmentId]);

  // Gửi tin nhắn chat
  const sendMessage = useCallback((text: string) => new Promise<void>((resolve, reject) => {
    const socket = socketRef.current;
    if (!text.trim() || !socket?.connected) return reject(new Error('Chưa kết nối phòng tư vấn.'));
    socket.timeout(10000).emit("telehealth:send-chat", {
      appointmentId,
      text: text.trim(),
    }, (error: Error | null, result?: { success: boolean; message?: string }) => {
      if (error) return reject(new Error('Chưa nhận được xác nhận gửi tin nhắn. Vui lòng kiểm tra kết nối.'));
      if (!result?.success) return reject(new Error(result?.message || 'Không thể lưu tin nhắn. Vui lòng thử lại.'));
      resolve();
    });
  }), [appointmentId]);

  // Kết thúc ca khám
  const endCall = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit("telehealth:end-call", {
        appointmentId,
        endedByRole: userRole,
      });
    }
  }, [appointmentId, userRole]);

  return {
    localStream,
    remoteStream,
    isConnected,
    isPeerInRoom,
    peerInfo,
    connectionStatus,
    isAudioMuted,
    isVideoOff,
    peerAudioMuted,
    peerVideoOff,
    messages,
    toggleAudio,
    toggleVideo,
    sendMessage,
    endCall,
    startCall,
    leaveRoom,
  };
}
