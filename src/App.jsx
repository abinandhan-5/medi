import { useState, useRef, useEffect } from 'react';
import { callGroq } from './groq.js';
import styles from './App.module.css';

const TABS = ['assess', 'chat'];

function ConfidenceBar({ score }) {
  const color = score >= 70 ? '#ff6b6b' : score >= 40 ? '#f0c060' : '#00c4a0';
  return (
    <div className={styles.confBar}>
      <div
        className={styles.confFill}
        style={{ width: `${score}%`, background: color, boxShadow: `0 0 12px ${color}55` }}
      />
    </div>
  );
}

function parseMarkdown(text) {
  return text
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^---$/gm, '<hr />')
    .replace(/^\d+\.\s(.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ol>$1</ol>')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/^(?!<[holi]|<hr)(.+)$/gm, '$1')
    .trim();
}

function ResultCard({ content }) {
  const urgencyMatch = content.match(/🔴|🟡|🟢/);
  const urgencyColor = urgencyMatch
    ? urgencyMatch[0] === '🔴' ? '#ff6b6b'
    : urgencyMatch[0] === '🟡' ? '#f0c060'
    : '#00c4a0'
    : '#00c4a0';

  const confMatch = content.match(/Confidence Score:\*\*\s*(\d+)%/);
  const confScore = confMatch ? parseInt(confMatch[1]) : null;

  return (
    <div className={styles.resultCard} style={{ borderColor: urgencyColor + '33' }}>
      <div className={styles.resultGlow} style={{ background: urgencyColor + '0a' }} />
      {confScore !== null && (
        <div className={styles.confSection}>
          <span className={styles.confLabel}>Overall Confidence</span>
          <div className={styles.confRow}>
            <ConfidenceBar score={confScore} />
            <span className={styles.confScore} style={{
              color: confScore >= 70 ? '#ff6b6b' : confScore >= 40 ? '#f0c060' : '#00c4a0'
            }}>{confScore}%</span>
          </div>
        </div>
      )}
      <div
        className={styles.resultContent}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
      />
    </div>
  );
}

function ChatBubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`${styles.bubble} ${isUser ? styles.bubbleUser : styles.bubbleAi}`}>
      {!isUser && <span className={styles.bubbleLabel}>Dr. Medi</span>}
      <div
        className={styles.bubbleText}
        dangerouslySetInnerHTML={{ __html: isUser ? msg.content : parseMarkdown(msg.content) }}
      />
    </div>
  );
}

function Spinner() {
  return (
    <div className={styles.spinnerWrap}>
      <div className={styles.spinner} />
      <span>Analysing symptoms…</span>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('assess');

  // Assess
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Chat
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Hello. I\'m Dr. Medi. You can ask me any medical questions or follow up on your assessment.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const handleAssess = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);

    const parts = [
      age && `Age: ${age}`,
      sex && `Sex: ${sex}`,
      duration && `Duration of symptoms: ${duration}`,
      `Symptoms: ${symptoms}`,
    ].filter(Boolean).join('\n');

    try {
      const res = await callGroq([{ role: 'user', content: parts }]);
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async () => {
    const msg = chatInput.trim();
    if (!msg || chatLoading) return;
    const newHistory = [...chatMessages, { role: 'user', content: msg }];
    setChatMessages(newHistory);
    setChatInput('');
    setChatLoading(true);
    try {
      const reply = await callGroq(newHistory.map(m => ({ role: m.role, content: m.content })));
      setChatMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${e.message}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChat(); }
  };

  return (
    <div className={styles.shell}>
      {/* Background grid */}
      <div className={styles.grid} aria-hidden />

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>Medi</div>
        <nav className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'assess' ? styles.tabActive : ''}`}
            onClick={() => setTab('assess')}
          >
            Symptom Analysis
          </button>
          <button
            className={`${styles.tab} ${tab === 'chat' ? styles.tabActive : ''}`}
            onClick={() => setTab('chat')}
          >
            Ask a Question
          </button>
        </nav>
      </header>

      {/* Main */}
      <main className={styles.main}>

        {/* ── ASSESS TAB ── */}
        {tab === 'assess' && (
          <div className={styles.assessWrap}>
            <div className={styles.formCard}>
              <h1 className={styles.formTitle}>Describe your symptoms</h1>

              <div className={styles.metaRow}>
                <div className={styles.field}>
                  <label className={styles.label}>Age</label>
                  <input
                    className={styles.input}
                    type="number"
                    placeholder="e.g. 42"
                    value={age}
                    onChange={e => setAge(e.target.value)}
                    min="1"
                    max="120"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Biological Sex</label>
                  <select
                    className={styles.input}
                    value={sex}
                    onChange={e => setSex(e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Duration</label>
                  <input
                    className={styles.input}
                    type="text"
                    placeholder="e.g. 3 weeks"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.field} style={{ marginTop: 4 }}>
                <label className={styles.label}>Symptoms</label>
                <textarea
                  className={styles.textarea}
                  placeholder="Describe your symptoms in detail — location, severity, what makes it better or worse, any other changes you've noticed..."
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                  rows={6}
                />
              </div>

              <button
                className={styles.submitBtn}
                onClick={handleAssess}
                disabled={loading || !symptoms.trim()}
              >
                {loading ? (
                  <><span className={styles.btnSpinner} /> Analysing…</>
                ) : (
                  'Get Assessment'
                )}
              </button>

              {error && (
                <div className={styles.errorBox}>
                  <strong>Error:</strong> {error}
                </div>
              )}
            </div>

            {loading && (
              <div className={styles.loadingCard}>
                <Spinner />
                <p className={styles.loadingNote}>Dr. Medi is reviewing your symptoms…</p>
              </div>
            )}

            {result && !loading && (
              <div className={styles.resultWrap}>
                <div className={styles.resultHeader}>
                  <span className={styles.resultBadge}>Assessment Complete</span>
                  <button
                    className={styles.askFollowUp}
                    onClick={() => {
                      setChatMessages(prev => [
                        ...prev,
                        { role: 'user', content: `I just got an assessment for: ${symptoms}. Here is the result:\n\n${result}\n\nI have some follow-up questions.` },
                        { role: 'assistant', content: 'Of course. What would you like to know about your assessment?' }
                      ]);
                      setTab('chat');
                    }}
                  >
                    Ask follow-up →
                  </button>
                </div>
                <ResultCard content={result} />
              </div>
            )}
          </div>
        )}

        {/* ── CHAT TAB ── */}
        {tab === 'chat' && (
          <div className={styles.chatWrap}>
            <div className={styles.chatMessages}>
              {chatMessages.map((msg, i) => (
                <ChatBubble key={i} msg={msg} />
              ))}
              {chatLoading && (
                <div className={styles.bubbleAi} style={{ padding: '14px 18px' }}>
                  <span className={styles.bubbleLabel}>Dr. Medi</span>
                  <div className={styles.typingDots}>
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className={styles.chatInputRow}>
              <textarea
                className={styles.chatInput}
                placeholder="Ask Dr. Medi a question…"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={handleChatKey}
                rows={1}
              />
              <button
                className={styles.sendBtn}
                onClick={handleChat}
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Send"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <span>Medi is an AI assistant. Not a substitute for professional medical advice.</span>
      </footer>
    </div>
  );
}
