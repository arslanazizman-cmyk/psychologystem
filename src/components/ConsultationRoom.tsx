import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Send,
  ShieldCheck,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type { AppointmentRecord, AuthUser, ChatMessage } from '../types';

interface ConsultationRoomProps {
  appointment: AppointmentRecord;
  user: AuthUser;
  token: string;
  initialMode?: 'chat' | 'audio' | 'video';
  onClose: () => void;
}

const ICE_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export const ConsultationRoom: React.FC<ConsultationRoomProps> = ({
  appointment,
  user,
  token,
  initialMode = 'chat',
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [wsState, setWsState] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [callState, setCallState] = useState<'idle' | 'calling' | 'incoming' | 'connected'>('idle');
  const [callMedia, setCallMedia] = useState<'audio' | 'video'>('video');
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [notice, setNotice] = useState('');
  const [participants, setParticipants] = useState<{ uid: string; name: string; role: string }[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pendingOfferRef = useRef<RTCSessionDescriptionInit | null>(null);
  const autoStartDoneRef = useRef(false);

  const cleanupMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    pendingOfferRef.current = null;
    setCallState('idle');
  };

  const ensurePeerConnection = () => {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection(ICE_CONFIG);
    pc.onicecandidate = (ev) => {
      if (ev.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'webrtc:ice-candidate',
            candidate: ev.candidate,
          }),
        );
      }
    };
    pc.ontrack = (ev) => {
      if (remoteVideoRef.current && ev.streams[0]) {
        remoteVideoRef.current.srcObject = ev.streams[0];
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') setCallState('connected');
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        cleanupMedia();
      }
    };
    pcRef.current = pc;
    return pc;
  };

  const startCall = async (media: 'audio' | 'video') => {
    setNotice('');
    setCallMedia(media);
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice('Your browser environment does not expose microphone or camera access for calls.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: media === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      const pc = ensurePeerConnection();
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      setCallState('calling');
      wsRef.current?.send(JSON.stringify({ type: 'call:invite', media }));
      wsRef.current?.send(JSON.stringify({ type: 'webrtc:offer', sdp: offer }));
    } catch {
      setNotice('Microphone or camera permission was denied. You can still use private text chat.');
      cleanupMedia();
    }
  };

  const acceptIncomingCall = async () => {
    if (!pendingOfferRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callMedia === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      const pc = ensurePeerConnection();
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      await pc.setRemoteDescription(new RTCSessionDescription(pendingOfferRef.current));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      wsRef.current?.send(JSON.stringify({ type: 'webrtc:answer', sdp: answer }));
      wsRef.current?.send(JSON.stringify({ type: 'call:accept' }));
      setCallState('connected');
    } catch {
      setNotice('Could not access media devices to answer this call.');
      cleanupMedia();
    }
  };

  const endCall = () => {
    wsRef.current?.send(JSON.stringify({ type: 'call:end' }));
    cleanupMedia();
    setNotice('Call ended.');
  };

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}&appointmentId=${encodeURIComponent(appointment.id)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsState('connected');
      if (initialMode !== 'chat' && !autoStartDoneRef.current) {
        autoStartDoneRef.current = true;
        startCall(initialMode);
      }
    };

    ws.onmessage = async (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.type === 'room:init') {
          setMessages(msg.messages || []);
          setParticipants(msg.participants || []);
        } else if (msg.type === 'presence:joined') {
          setParticipants((prev) =>
            prev.some((p) => p.uid === msg.uid)
              ? prev
              : [...prev, { uid: msg.uid, name: msg.name, role: msg.role }],
          );
          setNotice(`${msg.name} joined the private room.`);
        } else if (msg.type === 'presence:left') {
          setParticipants((prev) => prev.filter((p) => p.uid !== msg.uid));
        } else if (msg.type === 'chat:message' && msg.message) {
          setMessages((prev) =>
            prev.some((m) => m.id === msg.message.id) ? prev : [...prev, msg.message],
          );
        } else if (msg.type === 'call:invite') {
          setCallMedia(msg.media === 'audio' ? 'audio' : 'video');
          setCallState('incoming');
          setNotice(`Incoming ${msg.media === 'audio' ? 'voice' : 'video'} call from ${msg.fromName}.`);
        } else if (msg.type === 'webrtc:offer' && msg.sdp) {
          pendingOfferRef.current = msg.sdp;
        } else if (msg.type === 'webrtc:answer' && msg.sdp && pcRef.current) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          setCallState('connected');
        } else if (msg.type === 'webrtc:ice-candidate' && msg.candidate && pcRef.current) {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.candidate));
        } else if (msg.type === 'call:end' || msg.type === 'call:reject') {
          cleanupMedia();
          setNotice('The other participant ended the call.');
        }
      } catch {
        // ignore invalid messages
      }
    };

    ws.onclose = () => {
      setWsState('disconnected');
    };

    return () => {
      cleanupMedia();
      ws.close();
    };
  }, [appointment.id, token]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || wsRef.current?.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'chat:send', body: text }));
    setDraft('');
  };

  const toggleMic = () => {
    const tracks = localStreamRef.current?.getAudioTracks() || [];
    tracks.forEach((t) => (t.enabled = !micEnabled));
    setMicEnabled(!micEnabled);
  };

  const toggleCam = () => {
    const tracks = localStreamRef.current?.getVideoTracks() || [];
    tracks.forEach((t) => (t.enabled = !camEnabled));
    setCamEnabled(!camEnabled);
  };

  const counterpart =
    user.uid === appointment.clientUid ? appointment.psychologistName : appointment.clientName;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Private consultation room"
    >
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-[#123D2D]/15">
        {/* Room Header */}
        <div className="px-5 py-4 bg-[#123D2D] text-white flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold truncate">
              Private Consultation · {counterpart}
            </h2>
            <p className="text-xs text-[#EAF2ED]/85">
              {appointment.date} at {appointment.timeSlot} · Connection:{' '}
              <span className="capitalize">{wsState}</span> · {participants.length} in room
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => startCall('audio')}
              disabled={callState !== 'idle'}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" /> Voice Call
            </button>
            <button
              type="button"
              onClick={() => startCall('video')}
              disabled={callState !== 'idle'}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" /> Video Call
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close consultation room"
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {notice && (
          <div className="px-5 py-2 bg-[#EAF2ED] text-xs text-[#123D2D] flex items-center justify-between">
            <span>{notice}</span>
            {callState === 'incoming' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={acceptIncomingCall}
                  className="px-3 py-1 rounded bg-[#123D2D] text-white font-semibold cursor-pointer"
                >
                  Answer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    wsRef.current?.send(JSON.stringify({ type: 'call:reject' }));
                    cleanupMedia();
                  }}
                  className="px-3 py-1 rounded bg-red-700 text-white font-semibold cursor-pointer"
                >
                  Decline
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* WebRTC Call Surface */}
          <div className="lg:col-span-6 bg-[#182620] text-white flex flex-col justify-between p-4 relative">
            <div className="flex-1 grid grid-cols-1 gap-3 min-h-[180px]">
              <div className="rounded-xl overflow-hidden bg-black/40 relative flex items-center justify-center">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                {callState !== 'connected' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                    <ShieldCheck className="w-8 h-8 text-[#EAF2ED]/70 mb-2" />
                    <p className="text-sm font-medium">
                      {callState === 'calling'
                        ? 'Calling peer via WebRTC...'
                        : callState === 'incoming'
                          ? 'Incoming encrypted peer call'
                          : 'Private WebRTC Voice & Video Channel'}
                    </p>
                    <p className="mt-1 text-xs text-[#EAF2ED]/65 max-w-xs">
                      Audio and video connect directly peer-to-peer using browser WebRTC once both
                      participants are in this room.
                    </p>
                  </div>
                )}
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-28 h-20 object-cover rounded-lg border border-white/25 absolute bottom-3 right-3 bg-black/60"
                />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={toggleMic}
                disabled={callState === 'idle'}
                aria-label={micEnabled ? 'Mute microphone' : 'Unmute microphone'}
                className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-35 cursor-pointer"
              >
                {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={toggleCam}
                disabled={callState === 'idle'}
                aria-label={camEnabled ? 'Turn camera off' : 'Turn camera on'}
                className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-35 cursor-pointer"
              >
                {camEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={endCall}
                disabled={callState === 'idle'}
                aria-label="End call"
                className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" /> End Call
              </button>
            </div>
          </div>

          {/* Private Real-Time Text Chat */}
          <div className="lg:col-span-6 flex flex-col bg-[#F5F7F5] overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-center text-xs text-[#252B27]/60 mt-10">
                  No messages yet. Only you and {counterpart} can access this conversation.
                </p>
              ) : (
                messages.map((m) => {
                  const mine = m.senderUid === user.uid;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[11px] text-[#252B27]/60 mb-1">
                        {mine ? 'You' : m.senderName}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
                          mine
                            ? 'bg-[#123D2D] text-white'
                            : 'bg-white text-[#252B27] border border-[#123D2D]/10'
                        }`}
                      >
                        {m.body}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 bg-white border-t border-[#123D2D]/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a confidential message..."
                className="flex-1 rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
              />
              <button
                type="submit"
                disabled={wsState !== 'connected' || !draft.trim()}
                className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" /> Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
