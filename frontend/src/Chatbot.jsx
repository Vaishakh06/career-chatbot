
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

const API = "http://127.0.0.1:8000";

const ROLES = {
  student: {
    label: "Student",
    color: "#059669",
    bg: "#d1fae5",
    badge: "🎓 Student Mode",
    badgeBg: "#d1fae5",
    badgeColor: "#065f46",
    suggestions: [
      "Am I eligible for Infosys?",
      "What is the internship credit policy?",
      "Give me resume tips for CSE students",
      "How should I prepare for TCS interviews?",
      "What are the placement rules?",
    ],
    placeholder: "Ask about eligibility, internships, resume tips...",
    welcome:
      "Hi! I'm your Placement Assistant. Ask me anything about company eligibility, internships, resume tips, or interview prep.",
  },

  placement_officer: {
    label: "Placement Officer",
    color: "#2563eb",
    bg: "#dbeafe",
    badge: "🏢 Officer Mode",
    badgeBg: "#dbeafe",
    badgeColor: "#1e3a8a",
    suggestions: [
      "How many students are eligible for TCS?",
      "What is the debarment policy?",
      "List all companies with CGPA 7.5+ requirement",
      "What documents must students submit after internship?",
      "When does placement season start?",
    ],
    placeholder: "Ask about policies, schedules, eligibility rules...",
    welcome:
      "Welcome, Placement Officer. You have access to policy details, eligibility rules, schedules, and administrative guidelines.",
  },

  recruiter: {
    label: "Recruiter (restricted)",
    color: "#d97706",
    bg: "#fef3c7",
    badge: "🔒 Recruiter Mode",
    badgeBg: "#fef3c7",
    badgeColor: "#78350f",
    suggestions: [
      "What is the minimum CGPA for our drive?",
      "Which branches are eligible for placement?",
      "What is the general placement process?",
      "Can students with backlogs apply?",
    ],
    placeholder: "Ask about eligibility criteria and placement process...",
    welcome:
      "Welcome. You have restricted access — you can view eligibility criteria and the general placement process. Internal policies are not available in this mode.",
  },
};

export default function Chatbot() {
  const [role, setRole] = useState("student");

  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: ROLES.student.welcome,
      sources: [],
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [topK, setTopK] = useState(3);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const bottomRef = useRef(null);

  const currentRole = ROLES[role];

  // Automatically scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Change role and reset the conversation
  const handleRoleChange = (newRole) => {
    setRole(newRole);

    setMessages([
      {
        role: "bot",
        text: ROLES[newRole].welcome,
        sources: [],
      },
    ]);

    setShowSuggestions(true);
  };

  // Send a message to the backend
  const send = async (text) => {
    const q = (text ?? input).trim();

    if (!q || loading) return;

    setInput("");
    setShowSuggestions(false);

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: q,
      },
    ]);

    setLoading(true);

    try {
      const { data } = await axios.post(`${API}/chat`, {
        question: q,
        role,
        top_k: topK,
      });

      const answer =
        typeof data.answer === "string"
          ? data.answer
          : "I couldn't generate a valid response. Please try again.";

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: answer,
          sources: Array.isArray(data.sources) ? data.sources : [],
          docsRetrieved: data.num_docs_retrieved ?? 0,
        },
      ]);
    } catch (error) {
      console.error("Chatbot API error:", error);

      let errorMessage =
        "Sorry, I couldn't connect to the server. Please make sure the backend is running on port 8000 and try again.";

      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;

        errorMessage =
          typeof detail === "string"
            ? detail
            : "The server returned an error while processing your question.";
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: errorMessage,
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    app: {
      display: "flex",
      flexDirection: "column",
      height: "100dvh",
      maxWidth: 800,
      width: "100%",
      margin: "0 auto",
      fontFamily: "system-ui, sans-serif",
      background: "#fff",
      color: "#111827",
    },

    header: {
      padding: "12px 16px",
      borderBottom: "1px solid #e5e7eb",
      background: "#f9fafb",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 10,
    },

    avatar: {
      width: 38,
      height: 38,
      borderRadius: "50%",
      background: currentRole.bg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 700,
      color: currentRole.color,
      fontSize: 13,
      flexShrink: 0,
    },

    badge: {
      fontSize: 11,
      padding: "3px 10px",
      borderRadius: 12,
      background: currentRole.badgeBg,
      color: currentRole.badgeColor,
      fontWeight: 600,
      border: `1px solid ${currentRole.color}30`,
    },

    roleSelect: {
      fontSize: 13,
      border: "1px solid #d1d5db",
      borderRadius: 8,
      padding: "5px 10px",
      background: "#fff",
      cursor: "pointer",
    },

    paramsBar: {
      display: "flex",
      gap: 16,
      padding: "7px 16px",
      borderBottom: "1px solid #f3f4f6",
      background: "#fafafa",
      fontSize: 12,
      color: "#6b7280",
      alignItems: "center",
      flexWrap: "wrap",
    },

    messages: {
      flex: 1,
      minHeight: 0,
      overflowY: "auto",
      padding: "16px",
      display: "flex",
      flexDirection: "column",
      gap: 14,
    },

    userMsg: {
      display: "flex",
      gap: 8,
      flexDirection: "row-reverse",
      alignItems: "flex-start",
    },

    botMsg: {
      display: "flex",
      gap: 8,
      flexDirection: "row",
      alignItems: "flex-start",
    },

    userBubble: {
      padding: "10px 14px",
      borderRadius: "16px 4px 16px 16px",
      background: "#ede9fe",
      fontSize: 14,
      lineHeight: 1.7,
      color: "#111",
      maxWidth: "100%",
      minWidth: 0,
      overflowWrap: "anywhere",
    },

    botBubble: {
      padding: "10px 14px",
      borderRadius: "4px 16px 16px 16px",
      background: "#f3f4f6",
      fontSize: 14,
      lineHeight: 1.7,
      color: "#111",
      maxWidth: "100%",
      minWidth: 0,
      overflowWrap: "anywhere",
    },

    sourceTag: {
      fontSize: 11,
      padding: "2px 8px",
      borderRadius: 10,
      background: currentRole.bg,
      color: currentRole.color,
      border: `1px solid ${currentRole.color}40`,
    },

    sugBtn: {
      fontSize: 12,
      padding: "7px 13px",
      borderRadius: 16,
      border: "1px solid #d1d5db",
      background: "#fff",
      color: "#374151",
      cursor: "pointer",
      whiteSpace: "normal",
      textAlign: "left",
    },

    inputRow: {
      padding: "12px 16px",
      borderTop: "1px solid #e5e7eb",
      display: "flex",
      gap: 8,
      background: "#f9fafb",
    },

    input: {
      flex: 1,
      padding: "10px 14px",
      border: "1px solid #d1d5db",
      borderRadius: 10,
      fontSize: 14,
      outline: "none",
      minWidth: 0,
    },

    sendBtn: {
      padding: "10px 18px",
      background: currentRole.color,
      color: "#fff",
      border: "none",
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 600,
      cursor: "pointer",
      flexShrink: 0,
    },
  };

  return (
    <div style={styles.app}>
      {/* Header */}
      <div style={styles.header}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div style={styles.avatar}>CP</div>

          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>
              CareerPath Assistant
            </div>

            <div style={{ fontSize: 11, color: "#6b7280" }}>
              Placement & Internship Guidance
            </div>
          </div>

          <span style={styles.badge}>{currentRole.badge}</span>
        </div>

        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          style={styles.roleSelect}
          aria-label="Select chatbot role"
        >
          <option value="student">Student</option>
          <option value="placement_officer">Placement Officer</option>
          <option value="recruiter">Recruiter (restricted)</option>
        </select>
      </div>

      {/* Role information */}
      <div
        style={{
          padding: "8px 16px",
          background: currentRole.bg,
          borderBottom: `1px solid ${currentRole.color}20`,
          fontSize: 12,
          color: currentRole.badgeColor,
        }}
      >
        {role === "student" &&
          "You can ask about company eligibility, internships, resumes, and interview preparation."}

        {role === "placement_officer" &&
          "Full access: policies, eligibility rules, schedules, and administrative guidelines."}

        {role === "recruiter" &&
          "Restricted access: eligibility criteria and the general placement process only."}
      </div>

      {/* Model and retrieval settings */}
      <div style={styles.paramsBar}>
        <span>
          Model: <b style={{ color: "#111" }}>Groq</b>
        </span>

        <span>
          Embeddings: <b style={{ color: "#111" }}>MiniLM-L6</b>
        </span>

        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          Top-K:

          <input
            type="range"
            min={1}
            max={5}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            style={{ width: 60 }}
            aria-label="Number of document chunks to retrieve"
          />

          <b style={{ color: "#111" }}>{topK}</b>
        </span>
      </div>

      {/* Chat messages */}
      <div style={styles.messages}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={m.role === "user" ? styles.userMsg : styles.botMsg}
          >
            {/* Message avatar */}
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background:
                  m.role === "bot" ? currentRole.bg : "#ede9fe",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 700,
                color:
                  m.role === "bot" ? currentRole.color : "#5b21b6",
                flexShrink: 0,
              }}
            >
              {m.role === "bot" ? "CP" : "ME"}
            </div>

            {/* Message content */}
            <div
              style={{
                maxWidth: "78%",
                minWidth: 0,
              }}
            >
              <div
                className={
                  m.role === "bot"
                    ? "chatbot-response"
                    : "chatbot-user-message"
                }
                style={
                  m.role === "user"
                    ? styles.userBubble
                    : styles.botBubble
                }
              >
                {m.role === "bot" ? (
                  <ReactMarkdown>{m.text || ""}</ReactMarkdown>
                ) : (
                  m.text
                )}
              </div>

              {/* Retrieved document sources */}
              {m.role === "bot" && m.sources?.length > 0 && (
                <div
                  style={{
                    marginTop: 6,
                    display: "flex",
                    gap: 6,
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>
                    Sources:
                  </span>

                  {m.sources.map((s, j) => (
                    <span key={j} style={styles.sourceTag}>
                      📄 {String(s).split("/").pop().split("\\").pop()}
                    </span>
                  ))}

                  {m.docsRetrieved !== undefined && (
                    <span
                      style={{
                        fontSize: 11,
                        color: "#9ca3af",
                      }}
                    >
                      · {m.docsRetrieved} chunks retrieved
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading animation */}
        {loading && (
          <div style={styles.botMsg}>
            <div style={styles.avatar}>CP</div>

            <div
              style={{
                padding: "10px 14px",
                background: "#f3f4f6",
                borderRadius: "4px 16px 16px 16px",
                display: "flex",
                gap: 5,
                alignItems: "center",
              }}
              aria-label="Assistant is responding"
            >
              {[0, 0.2, 0.4].map((delay, i) => (
                <div
                  key={i}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#9ca3af",
                    animation: `blink 1.2s ${delay}s infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Suggested questions */}
        {showSuggestions && (
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginTop: 4,
            }}
          >
            {currentRole.suggestions.map((suggestion, i) => (
              <button
                key={i}
                onClick={() => send(suggestion)}
                style={styles.sugBtn}
                disabled={loading}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div style={styles.inputRow}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={currentRole.placeholder}
          style={styles.input}
          disabled={loading}
          aria-label="Enter your question"
        />

        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          style={{
            ...styles.sendBtn,
            opacity: loading || !input.trim() ? 0.6 : 1,
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </div>

      {/* Formatting and animation styles */}
      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.3; }
          40% { opacity: 1; }
        }

        * {
          box-sizing: border-box;
        }

        .chatbot-response {
          overflow-wrap: anywhere;
          word-break: normal;
        }

        .chatbot-response p {
          margin: 0 0 10px;
        }

        .chatbot-response p:last-child {
          margin-bottom: 0;
        }

        .chatbot-response h1,
        .chatbot-response h2,
        .chatbot-response h3,
        .chatbot-response h4 {
          font-size: 15px;
          line-height: 1.5;
          margin: 12px 0 6px;
          font-weight: 700;
        }

        .chatbot-response h1:first-child,
        .chatbot-response h2:first-child,
        .chatbot-response h3:first-child,
        .chatbot-response h4:first-child {
          margin-top: 0;
        }

        .chatbot-response ul,
        .chatbot-response ol {
          padding-left: 22px;
          margin: 6px 0 12px;
        }

        .chatbot-response li {
          margin-bottom: 5px;
        }

        .chatbot-response li:last-child {
          margin-bottom: 0;
        }

        .chatbot-response strong {
          font-weight: 700;
        }

        .chatbot-response blockquote {
          margin: 8px 0;
          padding-left: 12px;
          border-left: 3px solid #d1d5db;
          color: #4b5563;
        }

        .chatbot-response pre {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          padding: 10px;
          border-radius: 8px;
          background: #e5e7eb;
          overflow-x: auto;
        }

        .chatbot-response code {
          overflow-wrap: anywhere;
        }

        .chatbot-response a {
          color: #2563eb;
          text-decoration: underline;
        }

        .chatbot-response table {
          display: block;
          max-width: 100%;
          overflow-x: auto;
          border-collapse: collapse;
        }

        .chatbot-response th,
        .chatbot-response td {
          border: 1px solid #d1d5db;
          padding: 6px 8px;
          text-align: left;
        }

        @media (max-width: 600px) {
          .chatbot-response,
          .chatbot-user-message {
            font-size: 13px !important;
          }
        }
      `}</style>
    </div>
  );
}