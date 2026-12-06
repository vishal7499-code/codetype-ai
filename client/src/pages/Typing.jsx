import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Keyboard, { keyOf } from '../components/Keyboard.jsx';
import { MODES, TEXTS } from '../data/texts.js';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api';

const GUEST_LIMIT = 2;
const guestCount = () => Number(localStorage.getItem('ct_guest_count') || 0);

export default function Typing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [mode, setMode] = useState('home');
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [keystrokes, setKeystrokes] = useState(0);
  const [errors, setErrors] = useState(0);
  const [misses, setMisses] = useState({});
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('Click the box below and start typing. The timer starts on your first key.');

  const target = TEXTS[mode][index % TEXTS[mode].length];
  const locked = !user && guestCount() >= GUEST_LIMIT;

  // Live timer
  useEffect(() => {
    if (!startTime || done) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [startTime, done]);

  const seconds = startTime ? ((done ? now : Date.now()) - startTime) / 1000 : 0;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) correct++;
  const wpm = seconds > 2 ? Math.round(correct / 5 / (seconds / 60)) : 0;
  const accuracy = keystrokes ? Math.max(0, Math.round((100 * (keystrokes - errors)) / keystrokes)) : 100;

  const reset = (nextIndex) => {
    setIndex(nextIndex);
    setTyped('');
    setStartTime(null);
    setKeystrokes(0);
    setErrors(0);
    setDone(false);
  };

  const finish = async (finalWpm, finalAcc) => {
    setDone(true);
    setNow(Date.now());
    setMessage(`Well done! ${finalWpm} WPM at ${finalAcc}% accuracy. Next text is coming…`);

    if (user) {
      try {
        await api.post('/results', { kind: 'typing', mode: MODES.find((m) => m.id === mode).label, wpm: finalWpm, accuracy: finalAcc });
      } catch {
        setMessage('Result could not be saved. Check your internet connection.');
      }
    } else {
      localStorage.setItem('ct_guest_count', String(guestCount() + 1));
    }

    setTimeout(() => {
      if (!user && guestCount() >= GUEST_LIMIT) {
        navigate('/login', { state: { reason: 'guest-limit' } });
        return;
      }
      reset(index + 1);
      setMessage(`Last result: ${finalWpm} WPM, ${finalAcc}% accuracy. Keep going!`);
      inputRef.current?.focus();
    }, 2000);
  };

  const onChange = (e) => {
    if (done || locked) return;
    const value = e.target.value;
    if (!startTime) setStartTime(Date.now());

    // Count a new keystroke only when text was added
    let newErrors = errors;
    if (value.length > typed.length) {
      const i = value.length - 1;
      setKeystrokes((k) => k + 1);
      if (value[i] !== target[i]) {
        newErrors = errors + 1;
        setErrors(newErrors);
        const k = keyOf(target[i]);
        if (k && k !== 'enter') setMisses((m) => ({ ...m, [k]: (m[k] || 0) + 1 }));
      }
    }
    setTyped(value);

    if (value.length >= target.length) {
      const secs = (Date.now() - (startTime || Date.now())) / 1000;
      let ok = 0;
      for (let i = 0; i < target.length; i++) if (value[i] === target[i]) ok++;
      const finalWpm = secs > 2 ? Math.round(ok / 5 / (secs / 60)) : 0;
      const strokes = keystrokes + 1;
      const finalAcc = Math.max(0, Math.round((100 * (strokes - newErrors)) / strokes));
      finish(finalWpm, finalAcc);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault(); // Tab types two spaces in code mode
      onChange({ target: { value: typed + '  ' } });
    }
  };

  return (
    <section>
      <h1>Typing practice</h1>
      <p className="lede">
        Type the text in the box. The yellow key shows which key to press next. Keys you miss turn red.
      </p>

      <div className="tiles">
        <div className="tile"><b>{wpm}</b><span>words per minute</span></div>
        <div className="tile"><b>{accuracy}%</b><span>accuracy</span></div>
        <div className="tile"><b>{Math.round(seconds)}s</b><span>time</span></div>
      </div>

      <div className="card screen">
        <div className="bar">
          <div className="dots"><i /><i /><i /></div>
          <select
            value={mode}
            aria-label="Practice type"
            onChange={(e) => {
              setMode(e.target.value);
              setMisses({});
              reset(0);
            }}
          >
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>

        <div className="passage">
          {[...target].map((c, i) => {
            const cls = i < typed.length ? (typed[i] === c ? 'ok' : 'bad') : i === typed.length && !done ? 'cur' : '';
            return (
              <span key={i} className={cls}>
                {c === '\n' ? '↵\n' : c}
              </span>
            );
          })}
        </div>

        <div className="typebox">
          <p className="note">{locked ? 'Your 2 free exercises are done. Please login to keep practising.' : message}</p>
          {locked ? (
            <button onClick={() => navigate('/login', { state: { reason: 'guest-limit' } })}>Login to continue</button>
          ) : (
            <textarea
              ref={inputRef}
              rows={3}
              value={typed}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onPaste={(e) => e.preventDefault()}
              disabled={done}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              placeholder="Start typing here…"
              aria-label="Type here"
            />
          )}
        </div>
      </div>

      <Keyboard nextChar={done ? '' : target[typed.length]} misses={misses} />
    </section>
  );
}
