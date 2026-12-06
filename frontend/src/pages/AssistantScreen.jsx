import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlarmClock,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Flag,
  Leaf,
  ListChecks,
  Mic,
  Paperclip,
  PencilLine,
  Plus,
  Send,
  Settings2,
  Sparkles,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { ROUTES } from '../config/constants';
import { postActions } from '../config/postActions';
import { PreviewTag } from './ScreenKit';

const planItems = [
  {
    icon: 'learning',
    title: 'Learning (2 hours)',
    detail: 'Python Tutorial – Data Structures & Algorithms',
    time: '9:00 AM – 11:00 AM',
  },
  {
    icon: 'work',
    title: 'Work (3 hours)',
    detail: 'Complete project documentation',
    time: '11:30 AM – 2:30 PM',
  },
  {
    icon: 'health',
    title: 'Health (1 hour)',
    detail: 'Workout / Exercise',
    time: '6:00 PM – 7:00 PM',
  },
];

const suggestions = [
  { label: 'Summarize my week', icon: BarChart3 },
  { label: 'Find unfinished tasks', icon: ListChecks },
  { label: 'Suggest a habit', icon: Sparkles },
  { label: 'Show my progress', icon: Activity },
];

const toolItems = [
  ['Tasks', 'Read and organize your task list', CheckCircle2],
  ['Habits', 'Review check-ins and routines', Leaf],
  ['Goals', 'See goals and progress', Target],
  ['Calendar', 'Review events and open time', CalendarDays],
];

function AssistantLandscape() {
  return (
    <svg
      className="assistant-landscape-art"
      viewBox="0 0 1200 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="assistant-sky" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#f4dcfa" />
          <stop offset="0.43" stopColor="#ffc9ca" />
          <stop offset="0.7" stopColor="#8e9df2" />
          <stop offset="1" stopColor="#4555b8" />
        </linearGradient>
        <linearGradient id="assistant-mountain-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b69dd" />
          <stop offset="1" stopColor="#687fc8" />
        </linearGradient>
        <linearGradient id="assistant-mountain-front" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#31488e" />
          <stop offset="1" stopColor="#343e84" />
        </linearGradient>
        <linearGradient id="assistant-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#727ed0" />
          <stop offset="1" stopColor="#37417f" />
        </linearGradient>
        <radialGradient id="assistant-sun-glow">
          <stop offset="0" stopColor="#fffbe3" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#ffe5c9" stopOpacity="0.52" />
          <stop offset="1" stopColor="#ffe5c9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="260" fill="url(#assistant-sky)" />
      <circle cx="640" cy="104" r="112" fill="url(#assistant-sun-glow)" />
      <circle cx="640" cy="104" r="22" fill="#fff4dc" opacity="0.92" />
      <path
        d="M0 172 160 109 248 137 406 52 520 126 691 25 794 111 929 17 1035 92 1120 36 1200 77v183H0Z"
        fill="url(#assistant-mountain-back)"
        opacity="0.82"
      />
      <path
        d="m352 85 54-33 36 41 28-8 50 42-77-17-28 15-38-25-44 3-38 38-48 3Z"
        fill="#f4e6ff"
        opacity="0.88"
      />
      <path
        d="m631 63 60-38 43 35 48-13 55 53-84-20-35 18-45-20-43 13-43 42-48 4Z"
        fill="#f5eaff"
        opacity="0.86"
      />
      <path
        d="m864 50 65-33 40 33 40-8 43 43-69-15-37 19-40-21-40 16-39 37-48 4Z"
        fill="#eee8ff"
        opacity="0.72"
      />
      <path
        d="M0 191 139 147l100 29 113-65 121 46 136-45 143 57 124-49 106 31 106-51 112 43v117H0Z"
        fill="url(#assistant-mountain-front)"
      />
      <path
        d="M0 205c178-26 306 17 473-2s293-20 440-4 201 11 287-3v64H0Z"
        fill="url(#assistant-water)"
      />
      <path
        d="M0 221c186-12 317 14 472 4s290-15 433-4 210 8 295-1"
        fill="none"
        stroke="#c8c8ff"
        strokeOpacity=".4"
        strokeWidth="2"
      />
      <path
        d="M0 239c158-9 297 7 430 1s300-12 456-2 227 6 314-1"
        fill="none"
        stroke="#d8d5ff"
        strokeOpacity=".25"
        strokeWidth="2"
      />
      <path
        d="M0 185c102-17 158-6 235 8m485-7c94-12 168-7 247 9m106-17c41-3 80 3 127 13"
        fill="none"
        stroke="#d6d6fb"
        strokeOpacity=".34"
        strokeWidth="3"
      />
      <text
        x="820"
        y="80"
        fill="#fff"
        fillOpacity=".92"
        fontFamily="cursive"
        fontSize="31"
        fontStyle="italic"
      >
        Dream. Plan. Achieve.
      </text>
      <path
        d="M821 88c85 6 171 3 260-7"
        fill="none"
        stroke="#fff"
        strokeOpacity=".84"
        strokeWidth="2"
      />
    </svg>
  );
}

function PlanProposal({ approved, onApprove, onModify }) {
  return (
    <article className="plan-proposal-card">
      <div className="proposal-intro">
        <span className="proposal-avatar">
          <Sparkles size={18} />
        </span>
        <div>
          <b>Great! Here’s your personalized plan for today:</b>
          <span className="proposal-preview-label">
            Preview proposal · nothing has been added to your calendar
          </span>
        </div>
      </div>
      <div className="proposal-items">
        {planItems.map((item) => (
          <div className={`proposal-item ${item.icon}`} key={item.title}>
            <span className="proposal-item-icon">
              {item.icon === 'learning' ? <span className="graduation-mark">◆</span> : null}
              {item.icon === 'work' ? <span className="briefcase-mark">▣</span> : null}
              {item.icon === 'health' ? <Activity size={15} /> : null}
            </span>
            <span className="proposal-item-copy">
              <b>{item.title}</b>
              <small>{item.detail}</small>
            </span>
            <Circle className="proposal-select" size={18} />
            <time>{item.time}</time>
          </div>
        ))}
      </div>
      <p className="proposal-question">
        {approved
          ? 'Approval noted in this preview.'
          : 'Would you like me to add these to your calendar?'}
      </p>
      <div className="proposal-buttons">
        <button className="proposal-approve" onClick={onApprove} disabled={approved}>
          {approved ? <Check size={14} /> : <CalendarDays size={14} />}
          {approved ? 'Approved in preview' : 'Yes, Add to Calendar'}
        </button>
        <button className="proposal-modify" onClick={onModify}>
          <PencilLine size={14} /> Modify Plan
        </button>
      </div>
      <div className="proposal-tip">
        <span>🏆</span>
        <span>Tip: Take short breaks between activities for better focus!</span>
        <time>09:12 AM</time>
      </div>
    </article>
  );
}

export function AssistantScreen() {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState(() => crypto.randomUUID());
  const [socketStatus, setSocketStatus] = useState('connecting');
  const socketRef = useRef(null);
  const pendingRequestRef = useRef(null);
  const [contextTab, setContextTab] = useState('Your Context');
  const [approved, setApproved] = useState(false);
  const [contextExpanded, setContextExpanded] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'request',
      role: 'user',
      text: 'Plan my day for today. I want to focus on learning Python, complete my work tasks and exercise.',
      time: '09:11 AM',
    },
    { id: 'proposal', role: 'assistant', type: 'plan' },
    {
      id: 'confirmation',
      role: 'user',
      text: 'Looks perfect! Please add it.',
      time: '09:13 AM',
    },
  ]);

  useEffect(() => {
    let stopped = false;
    let reconnectTimer;
    let retryDelay = 500;

    const connect = () => {
      if (stopped) return;
      setSocketStatus('connecting');
      const socket = postActions.assistant.connect();
      socketRef.current = socket;

      socket.onopen = () => {
        retryDelay = 500;
        setSocketStatus('connected');
      };

      socket.onmessage = (event) => {
        let payload;
        try {
          payload = JSON.parse(event.data);
        } catch {
          return;
        }
        if (payload.request_id && pendingRequestRef.current !== payload.request_id) return;
        if (payload.type === 'assistant_message') {
          pendingRequestRef.current = null;
          setMessages((items) => [...items, {
            id: payload.message_id,
            role: 'assistant',
            text: payload.content,
            time: 'Just now',
          }]);
          setSending(false);
        } else if (payload.type === 'error') {
          pendingRequestRef.current = null;
          setMessages((items) => [...items, {
            id: `error-${Date.now()}`,
            role: 'assistant',
            text: payload.detail || 'The assistant could not respond. Please try again.',
            time: 'Just now',
            error: true,
          }]);
          setSending(false);
        }
      };

      socket.onerror = () => socket.close();
      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        if (pendingRequestRef.current) {
          pendingRequestRef.current = null;
          setSending(false);
          setMessages((items) => [...items, {
            id: `error-${Date.now()}`,
            role: 'assistant',
            text: 'Connection lost before the reply arrived. Please send your message again.',
            time: 'Just now',
            error: true,
          }]);
        }
        if (!stopped) {
          setSocketStatus('disconnected');
          reconnectTimer = window.setTimeout(connect, retryDelay);
          retryDelay = Math.min(retryDelay * 2, 8000);
        }
      };
    };

    connect();
    return () => {
      stopped = true;
      pendingRequestRef.current = null;
      window.clearTimeout(reconnectTimer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  const send = (event) => {
    event.preventDefault();
    const text = message.trim();
    const socket = socketRef.current;
    if (!text || sending || socket?.readyState !== WebSocket.OPEN) return;
    const requestId = crypto.randomUUID();
    setMessages((items) => [...items, { id: `user-${Date.now()}`, role: 'user', text, time: 'Just now' }]);
    setMessage('');
    setSending(true);
    try {
      pendingRequestRef.current = requestId;
      socket.send(JSON.stringify({
        type: 'message',
        request_id: requestId,
        conversation_id: conversationId,
        content: text,
      }));
    } catch {
      pendingRequestRef.current = null;
      setSending(false);
      setMessages((items) => [...items, {
        id: `error-${Date.now()}`,
        role: 'assistant',
        text: 'Could not send your message. Reconnecting to the assistant…',
        time: 'Just now',
        error: true,
      }]);
    }
  };

  const startNewChat = () => {
    pendingRequestRef.current = null;
    setSending(false);
    setConversationId(crypto.randomUUID());
    setApproved(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: 'Hello! How can I help you today? Choose a suggestion below or tell me what’s on your mind.',
        time: 'Just now',
      },
    ]);
  };

  const modifyPlan = () => {
    setMessage('Please modify my plan: ');
    document.querySelector('.assistant-composer textarea')?.focus();
  };

  return (
    <div className="screen-page assistant-screen">
      <section className="assistant-hero">
        <AssistantLandscape />
        <div className="assistant-hero-wash" />
        <div className="assistant-hero-content">
          <span className="assistant-hero-icon">
            <Sparkles size={23} />
          </span>
          <div className="assistant-hero-title">
            <h1>AI Assistant</h1>
            <p>Your personal assistant, always here to help.</p>
          </div>
          <button className="assistant-new-chat" onClick={startNewChat}>
            <Plus size={15} /> New Chat
          </button>
          <button
            className="assistant-mobile-context"
            onClick={() => setContextExpanded((value) => !value)}
          >
            Your Context
          </button>
        </div>
        <div className="assistant-hero-prompts">
          <button className="hero-prompt primary" onClick={() => setMessage('Plan my day')}>
            <CalendarDays size={15} /> Plan my day
          </button>
          <button className="hero-prompt" onClick={() => setMessage('Create a task')}>
            <CheckCircle2 size={15} /> Create a task
          </button>
          <button className="hero-prompt" onClick={() => setMessage('Track my habits')}>
            <Leaf size={15} /> Track my habits
          </button>
          <button className="hero-prompt" onClick={() => setMessage('Show my goals')}>
            <Target size={15} /> Show my goals
          </button>
          <button className="hero-prompt" onClick={() => setMessage('Get insights')}>
            <BarChart3 size={15} /> Get insights
          </button>
        </div>
        <PreviewTag />
      </section>

      <div className="assistant-layout">
        <section className="chat-panel">
          <div className="chat-messages" aria-live="polite">
            {messages.map((item) => (
              <div className={`chat-message ${item.role}`} key={item.id}>
                {item.role === 'assistant' ? (
                  <span className="chat-avatar assistant-avatar">
                    <Sparkles size={17} />
                  </span>
                ) : (
                  <span className="chat-avatar user-avatar">VK</span>
                )}
                {item.type === 'plan' ? (
                  <PlanProposal
                    approved={approved}
                    onApprove={() => setApproved(true)}
                    onModify={modifyPlan}
                  />
                ) : (
                  <div className="chat-bubble">
                    <p>{item.text}</p>
                    <span className="chat-time">{item.time}</span>
                  </div>
                )}
                {item.role === 'user' && <Check className="message-delivered" size={13} />}
              </div>
            ))}
          </div>

          <div className="assistant-suggestions">
            {suggestions.map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => setMessage(label)}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          <form className="chat-composer assistant-composer" onSubmit={send}>
            <span className="composer-avatar">
              <Sparkles size={18} />
            </span>
            <textarea
              rows="1"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  send(event);
                }
              }}
              placeholder="Ask me anything… or choose a suggestion"
              aria-label="Message the AI assistant"
            />
            <button
              type="button"
              className="composer-attachment"
              aria-label="Attach a file"
              disabled
              title="File attachments are not available yet"
            >
              <Paperclip size={17} />
            </button>
            <button
              type="button"
              className="composer-microphone"
              aria-label="Voice input"
              disabled
              title="Voice input is not available yet"
            >
              <Mic size={17} />
            </button>
            <button className="composer-send" aria-label="Send message" disabled={!message.trim() || sending || socketStatus !== 'connected'}>
              <Send size={16} />
            </button>
          </form>
          <div className={`assistant-connection-status ${socketStatus}`} role="status">
            <span />
            {socketStatus === 'connected' ? 'Connected' : socketStatus === 'connecting' ? 'Connecting to assistant…' : 'Reconnecting to assistant…'}
          </div>
        </section>

        <aside className={`assistant-context ${contextExpanded ? 'context-expanded' : ''}`}>
          <div className="context-tabs">
            {['Your Context', 'Tools'].map((tab) => (
              <button
                key={tab}
                className={contextTab === tab ? 'active' : ''}
                onClick={() => setContextTab(tab)}
              >
                {tab}
              </button>
            ))}
            <button
              className="context-expand"
              aria-label={contextExpanded ? 'Collapse context panel' : 'Expand context panel'}
              onClick={() => setContextExpanded((value) => !value)}
            >
              {contextExpanded ? <X size={15} /> : <ArrowRight size={15} />}
            </button>
          </div>

          {contextTab === 'Your Context' ? (
            <>
              <section className="context-section today-overview">
                <div className="context-section-title">
                  <h2>
                    <Sparkles size={15} /> Today’s Overview
                  </h2>
                  <NavLink to={ROUTES.myDay}>
                    View Details <ArrowRight size={12} />
                  </NavLink>
                </div>
                <div className="context-metrics">
                  <ContextMetric icon={CheckCircle2} value="5" label="Tasks" tone="violet" />
                  <ContextMetric icon={Leaf} value="4" label="Habits" tone="green" />
                  <ContextMetric icon={Target} value="2" label="Goals" tone="orange" />
                  <ContextMetric icon={CalendarDays} value="3" label="Events" tone="blue" />
                </div>
                <div className="context-preview-caption">Illustrative preview numbers</div>
              </section>

              <section className="context-section upcoming-events">
                <div className="context-section-title">
                  <h2>
                    <AlarmClock size={15} /> Upcoming Events
                  </h2>
                  <NavLink to={ROUTES.calendar}>
                    View All <ArrowRight size={12} />
                  </NavLink>
                </div>
                <div className="event-list">
                  <ContextEvent
                    title="Python Learning Session"
                    time="09:00 AM – 11:00 AM"
                    tone="violet"
                  />
                  <ContextEvent title="Team Sync Meeting" time="11:30 AM – 12:30 PM" tone="blue" />
                  <ContextEvent title="Workout Session" time="06:00 PM – 07:00 PM" tone="green" />
                </div>
              </section>

              <section className="context-section goal-overview">
                <div className="context-section-title">
                  <h2>Your Goals</h2>
                  <NavLink to={ROUTES.goals}>
                    View All <ArrowRight size={12} />
                  </NavLink>
                </div>
                <NavLink className="context-goal" to={ROUTES.goals}>
                  <span className="goal-ring">
                    <b>70%</b>
                  </span>
                  <span>
                    <b>Become an AI Engineer</b>
                    <small>4 of 6 goal steps</small>
                  </span>
                </NavLink>
              </section>

              <section className="assistant-cheer">
                <span>
                  <b>You’re doing great!</b>
                  <small>Keep up the amazing progress this week.</small>
                </span>
                <span className="cheer-trophy">🏆</span>
                <Sparkles size={15} />
              </section>
            </>
          ) : (
            <section className="context-section tools-section">
              <div className="context-section-title">
                <h2>
                  <Wrench size={15} /> Available Tools
                </h2>
                <span className="tools-status">Preview</span>
              </div>
              <p className="tools-description">
                Milo can use these workspace capabilities after you connect your account.
              </p>
              {toolItems.map(([title, description, Icon]) => (
                <div className="tool-row" key={title}>
                  <span className="tool-icon">
                    <Icon size={15} />
                  </span>
                  <span>
                    <b>{title}</b>
                    <small>{description}</small>
                  </span>
                  <span className="tool-state">Not connected</span>
                </div>
              ))}
              <div className="tool-approval-note">
                <CheckCircle2 size={14} /> Actions require your approval before saving.
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function ContextMetric({ icon: Icon, value, label, tone }) {
  return (
    <div className={`context-metric ${tone}`}>
      <span>
        <Icon size={16} />
      </span>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  );
}

function ContextEvent({ title, time, tone }) {
  return (
    <div className="context-event">
      <span className={`event-timeline-dot ${tone}`} />
      <span>
        <b>{title}</b>
        <small>{time}</small>
      </span>
      <CalendarDays size={14} />
    </div>
  );
}
