
import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Square,
  Trash2,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const suggestions = [
  "Explore my projects",
  "Explain my AI tech stack",
  "How do I approach development?",
];

export default function AssistantAvatar() {
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState(
    "Ask a question or tap the microphone to speak."
  );
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [conversation, setConversation] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");

  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const messagesEndRef = useRef(null);

  // Automatically scroll to the latest conversation message.
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "end",
  });
}, [conversation, loading]);

  // Stop microphone and speech when this component unmounts.
  useEffect(() => {
    return () => {
      listeningRef.current = false;

      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;

        try {
          recognitionRef.current.stop();
        } catch {
          // Recognition may already have stopped.
        }
      }

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  }
  function clearChat() {
  stopSpeaking();

  if (listeningRef.current) {
    listeningRef.current = false;
    setListening(false);

    try {
      recognitionRef.current?.stop();
    } catch {
      // Microphone may already be stopped.
    }
  }

  setConversation([]);
  setCurrentQuestion("");
  setCurrentAnswer("");
  setMessage("");
  setNotice("Chat cleared. Ask JARVIS a new question.");
}

  function speakAnswer(text) {
    if (!voiceEnabled || !("speechSynthesis" in window)) {
      return;
    }

    window.speechSynthesis.cancel();

    // Remove Markdown syntax so it is not read aloud.
    const plainText = text
      .replace(/```[\s\S]*?```/g, " Code block omitted. ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~#>]/g, "")
      .replace(/^\s*[-+]\s+/gm, "")
      .replace(/^\s*\d+\.\s+/gm, "")
      .replace(/\n+/g, ". ")
      .trim();

    if (!plainText) return;

    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  
async function submitQuestion(question = message) {
  const cleanQuestion = question.trim();

  if (!cleanQuestion || loading) return;

  stopSpeaking();
  setMessage("");
  setCurrentQuestion(cleanQuestion);
  setCurrentAnswer("");
  setLoading(true);
  setNotice("Thinking... connecting to Gemini AI.");

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: cleanQuestion,
        history: conversation
          .slice(-8)
          .filter(
            (item) =>
              (item.role === "user" || item.role === "assistant") &&
              !item.error
          )
          .map((item) => ({
            role: item.role,
            content: item.text,
          })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || `Request failed with status ${response.status}`
      );
    }

    if (!data.answer) {
      throw new Error("The AI returned an empty response.");
    }

    // Show the new answer in the dedicated response panel.
    setCurrentAnswer(data.answer);

    // Keep conversation history for follow-up questions.
    setConversation((previous) => [
      ...previous,
      { role: "user", text: cleanQuestion },
      { role: "assistant", text: data.answer },
    ]);

    setNotice(
      voiceEnabled && "speechSynthesis" in window
        ? "Answer ready. Speaking response..."
        : "Response generated successfully."
    );

    speakAnswer(data.answer);
  } catch (error) {
    const errorMessage =
      error.message || "Unable to connect to JARVIS. Please try again.";

    setCurrentAnswer(errorMessage);
    setNotice(errorMessage);

    setConversation((previous) => [
      ...previous,
      { role: "user", text: cleanQuestion },
      { role: "assistant", text: errorMessage, error: true },
    ]);
  } finally {
    setLoading(false);
  }
}


  function stopListening() {
    listeningRef.current = false;
    setListening(false);

    try {
      recognitionRef.current?.stop();
    } catch {
      // The microphone may already be stopped.
    }

    setNotice("Voice input stopped.");
  }

  function startVoice() {
    if (listeningRef.current) {
      stopListening();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setNotice(
        "Voice input is not supported in this browser. Please use Chrome or another supported browser, or type your question."
      );
      return;
    }

    if (loading) {
      setNotice("Please wait for the current answer to finish.");
      return;
    }

    stopSpeaking();

    // Create a fresh recognition session for each recording.
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    let finalTranscript = "";

    recognition.onstart = () => {
      listeningRef.current = true;
      setListening(true);
      setNotice("Listening... speak your question now.");
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += `${transcript} `;
        } else {
          interimTranscript += transcript;
        }
      }

      const currentTranscript =
        `${finalTranscript} ${interimTranscript}`.trim();

      if (currentTranscript) {
        setMessage(currentTranscript);
        setNotice("I am hearing you...");
      }
    };

    recognition.onerror = (event) => {
      listeningRef.current = false;
      setListening(false);

      const messages = {
        "not-allowed":
          "Microphone permission was denied. Allow microphone access in your browser settings.",
        "no-speech":
          "I did not hear anything. Tap the microphone and try again.",
        "audio-capture":
          "No microphone was detected. Check your microphone connection.",
        network:
          "Speech recognition encountered a network issue. You can type your question instead.",
      };

      setNotice(
        messages[event.error] ||
          `Voice input error: ${event.error}. You can type your question instead.`
      );
    };

    recognition.onend = () => {
      listeningRef.current = false;
      setListening(false);

      const transcript = finalTranscript.trim();

      if (transcript) {
        setMessage("");
        submitQuestion(transcript);
      } else {
        setNotice((previous) =>
          previous.startsWith("I am hearing you")
            ? "No complete question was captured. Please try again."
            : previous
        );
      }
    };

    try {
      recognition.start();
    } catch {
      listeningRef.current = false;
      setListening(false);
      setNotice("Could not start the microphone. Please try again.");
    }
  }

  function toggleVoiceOutput() {
    if (voiceEnabled) {
      setVoiceEnabled(false);
      stopSpeaking();
      setNotice("Spoken responses are off. Text responses will continue.");
    } else {
      setVoiceEnabled(true);
      setNotice("Spoken responses are enabled.");
    }
  }

  return (
    <aside className="assistant-card" aria-label="JARVIS portfolio assistant">
      <div className="assistant-heading">
        <div className="assistant-title-icon">
          <Sparkles size={21} />
        </div>

        <div>
          <strong>JARVIS</strong>
          <span>Your portfolio guide</span>
        </div>

        <span className="online-indicator">
          <i />
          {listening
            ? "Listening"
            : loading
              ? "Thinking"
              : speaking
                ? "Speaking"
                : "AI Assistant"}
        </span>
      </div>

     

<div
  className={`avatar-stage ${
    listening
      ? "avatar-listening"
      : loading
        ? "avatar-thinking"
        : speaking
          ? "avatar-speaking"
          : "avatar-idle"
  }`}
  aria-label={`JARVIS avatar: ${
    listening
      ? "listening"
      : loading
        ? "thinking"
        : speaking
          ? "speaking"
          : "idle"
  }`}
>


        <div className="avatar-orbit orbit-one" />
        <div className="avatar-orbit orbit-two" />
        <div className="avatar-orbit orbit-three" />
        <div className="avatar-glow" />

        <div className="avatar-core">
          <AudioLines size={42} strokeWidth={1.5} />
        </div>

        <span className="avatar-spark spark-one">✦</span>
        <span className="avatar-spark spark-two">✧</span>
      </div>

      <div className="assistant-greeting">
        Hello! I'm Aditya's AI assistant. Ask me about his projects, skills,
        technologies, or development workflow. You can type or speak.
      </div>

      

<div className="assistant-response-panel" aria-live="polite">
  <div className="assistant-response-header">
    <div className="assistant-response-icon">
      <Sparkles size={18} />
    </div>

    <div>
      <strong>JARVIS Response</strong>
      <span>
        {loading
          ? "Generating your answer..."
          : conversation.length > 0
            ? "Conversation history"
            : "Your AI assistant"}
      </span>
    </div>

    <button
      type="button"
      className="assistant-clear-button"
      onClick={clearChat}
      disabled={loading || conversation.length === 0}
      title="Clear conversation"
      aria-label="Clear conversation"
    >
      <Trash2 size={17} />
    </button>
  </div>

  <div className="assistant-response-content">
    {conversation.length === 0 && !loading && (
      <p className="assistant-response-placeholder">
        Your conversation will appear here. Ask JARVIS anything!
      </p>
    )}

    {conversation.map((item, index) => (
      <div key={index}>
        {item.role === "user" ? (
          <div className="assistant-current-question">
            <span>YOUR QUESTION</span>
            <p>{item.text}</p>
          </div>
        ) : (
          <div className="assistant-current-answer">
            <span className="assistant-answer-label">
              {item.error ? "ERROR" : "JARVIS ANSWER"}
            </span>

            <div className="assistant-message-text">
              <ReactMarkdown>{item.text}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    ))}

    {loading && (
      <>
        <div className="assistant-current-question">
          <span>YOUR QUESTION</span>
          <p>{currentQuestion}</p>
        </div>

        <div className="assistant-thinking">
          <span className="assistant-thinking-dot" />
          <span className="assistant-thinking-dot" />
          <span className="assistant-thinking-dot" />
          <span>JARVIS is thinking...</span>
        </div>
      </>
    )}

    <div ref={messagesEndRef} />
  </div>
</div>



      <div className="suggestions">
        {suggestions.map((item) => (
          <button
            key={item}
            className="suggestion"
            disabled={loading || listening}
            onClick={() => submitQuestion(item)}
          >
            {item}
            <span>↗</span>
          </button>
        ))}
      </div>

      <form
        className="assistant-input"
        onSubmit={(event) => {
          event.preventDefault();
          submitQuestion();
        }}
      >
        <label className="sr-only" htmlFor="assistant-question">
          Ask the portfolio assistant
        </label>

        <input
          id="assistant-question"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={listening ? "Listening to your voice..." : "Ask me anything..."}
          disabled={loading}
          maxLength={1000}
        />

        <button
          type="button"
          className="voice-button"
          onClick={startVoice}
          disabled={loading}
          aria-label={listening ? "Stop voice input" : "Start voice input"}
          title={listening ? "Stop listening" : "Speak to JARVIS"}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <button
          type="submit"
          className="send-button"
          aria-label="Send question"
          disabled={loading || listening || !message.trim()}
        >
          <Send size={17} />
        </button>
      </form>

      <div className="assistant-voice-controls">
        <button type="button" onClick={toggleVoiceOutput}>
          {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          {voiceEnabled ? "Voice on" : "Voice off"}
        </button>

        {speaking && (
          <button type="button" onClick={stopSpeaking}>
            <Square size={14} />
            Stop speaking
          </button>
        )}
      </div>

      <p className="assistant-notice" aria-live="polite">
        {notice}
      </p>
    </aside>
  );
}
