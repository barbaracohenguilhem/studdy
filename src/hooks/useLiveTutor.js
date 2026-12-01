import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { endVoiceTutor, startVoiceTutor } from "@/lib/server-fns";

function waitForIce(pc) {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      pc.removeEventListener("icegatheringstatechange", onChange);
      clearTimeout(timer);
      resolve();
    };
    const onChange = () => {
      if (pc.iceGatheringState === "complete") finish();
    };
    const timer = setTimeout(finish, 4000);
    pc.addEventListener("icegatheringstatechange", onChange);
  });
}

function readableError(error) {
  const message = String(error?.message || "");
  const status = Number(error?.status || 0);
  if (error?.name === "NotAllowedError" || /permission|denied/i.test(message)) {
    return "Microphone access is blocked. Allow the mic in your browser, then try again.";
  }
  if (error?.name === "NotFoundError") return "No microphone found. Connect one and try again.";
  if (status === 402 || /insufficient_credits/.test(message)) return "The live tutor is unavailable right now.";
  if (status === 403 || /authentication_required/.test(message)) return "Please sign in again to talk with your tutor.";
  if (status === 429) return "The tutor is busy right now. Try again in a moment.";
  if (status === 502 || status === 503) return "Couldn't connect the tutor. Please try again.";
  return "Couldn't connect the live tutor. Please try again.";
}

export default function useLiveTutor({ lessonId }) {
  const startFn = useServerFn(startVoiceTutor);
  const endFn = useServerFn(endVoiceTutor);

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(false);
  const [studentLine, setStudentLine] = useState("");
  const [tutorLine, setTutorLine] = useState("");
  const [needsTap, setNeedsTap] = useState(false);

  const audioRef = useRef(null);
  const pcRef = useRef(null);
  const dcRef = useRef(null);
  const streamRef = useRef(null);
  const sessionRef = useRef(null);

  const teardown = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    try {
      dcRef.current?.close();
    } catch {
      /* already closed */
    }
    dcRef.current = null;
    try {
      pcRef.current?.close();
    } catch {
      /* already closed */
    }
    pcRef.current = null;
  }, []);

  const endSession = useCallback(() => {
    const sessionId = sessionRef.current;
    sessionRef.current = null;
    teardown();
    if (sessionId) endFn({ data: { sessionId } }).catch(() => {});
  }, [endFn, teardown]);

  useEffect(() => {
    const onHide = () => endSession();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      endSession();
    };
  }, [endSession]);

  const start = useCallback(async () => {
    if (status === "connecting" || status === "live") return;
    setError("");
    setStudentLine("");
    setTutorLine("");
    setNeedsTap(false);
    setStatus("connecting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      streamRef.current = stream;

      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      pc.ontrack = (event) => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.srcObject = event.streams[0];
        audio.play().catch(() => setNeedsTap(true));
      };

      const channel = pc.createDataChannel("oai-events");
      dcRef.current = channel;

      channel.onopen = () => {
        channel.send(
          JSON.stringify({
            type: "session.commentary.append",
            delegation_id: null,
            content: "Begin the conversation now.",
          }),
        );
        setStatus("live");
      };

      channel.onmessage = (event) => {
        let payload;
        try {
          payload = JSON.parse(event.data);
        } catch {
          return;
        }
        const type = payload?.type || "";
        const delta = typeof payload?.delta === "string" ? payload.delta : "";
        if (type === "session.input_transcript.delta" && delta) {
          setStudentLine((prev) => (prev + delta).slice(-280));
        } else if (type === "session.output_transcript.delta" && delta) {
          setTutorLine((prev) => (prev + delta).slice(-280));
        } else if (type === "error") {
          setError(payload?.message || "The tutor had a hiccup. Please try again.");
        }
      };

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitForIce(pc);

      const session = await startFn({ data: { lessonId, sdp: pc.localDescription.sdp } });
      sessionRef.current = session.sessionId;
      await pc.setRemoteDescription({ type: "answer", sdp: session.sdp });
    } catch (caught) {
      endSession();
      setStatus("idle");
      setError(readableError(caught));
    }
  }, [endSession, lessonId, startFn, status]);

  const hangUp = useCallback(() => {
    endSession();
    setStatus("idle");
    setMuted(false);
    setNeedsTap(false);
    setStudentLine("");
    setTutorLine("");
  }, [endSession]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next;
    });
    setMuted(next);
  }, [muted]);

  const resumeAudio = useCallback(() => {
    audioRef.current
      ?.play()
      .then(() => setNeedsTap(false))
      .catch(() => setNeedsTap(true));
  }, []);

  return {
    status,
    error,
    muted,
    studentLine,
    tutorLine,
    needsTap,
    audioRef,
    start,
    hangUp,
    toggleMute,
    resumeAudio,
  };
}