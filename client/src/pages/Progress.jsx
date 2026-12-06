import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function Progress() {
  const [summary, setSummary] = useState(null);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/results/summary'), api.get('/results/me')])
      .then(([s, r]) => {
        setSummary(s.data);
        setResults(r.data.results);
      })
      .catch((err) => setError(errMsg(err)));
  }, []);

  if (error) return <p className="err">{error}</p>;
  if (!summary) return <p className="note">Loading your progress…</p>;

  const typing = results.filter((r) => r.kind === 'typing').slice(0, 10).reverse();
  const quizzes = results.filter((r) => r.kind === 'quiz').slice(0, 8);
  const max = Math.max(1, ...typing.map((r) => r.wpm));

  const stats = [
    [summary.tests, 'typing tests'],
    [summary.bestWpm, 'best WPM'],
    [`${summary.avgAccuracy}%`, 'average accuracy'],
    [summary.quizzes, 'quizzes'],
    [`${summary.quizPercent}%`, 'quiz score'],
  ];

  return (
    <section>
      <h1>Your progress</h1>
      <p className="lede">Saved to your account, so you can see it on any lab computer.</p>
      <div className="pstats">
        {stats.map(([b, s]) => (
          <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>
        ))}
      </div>
      <div className="grid">
        <div className="card">
          <h2>Typing speed, last 10 tests</h2>
          {typing.length ? (
            typing.map((r) => (
              <div className="pbar" key={r._id}>
                <span>{fmt(r.createdAt)}</span>
                <i style={{ width: `${Math.max(2, (70 * r.wpm) / max)}%` }} />
                <b>{r.wpm}</b>
              </div>
            ))
          ) : (
            <p className="note">No typing tests yet. Finish one in Typing.</p>
          )}
        </div>
        <div className="card">
          <h2>Quiz results</h2>
          {quizzes.length ? (
            quizzes.map((r) => (
              <div className="pbar" key={r._id}>
                <span>{fmt(r.createdAt)}</span>
                <span className="grow">{r.topic}</span>
                <b>{r.score}/{r.total}</b>
              </div>
            ))
          ) : (
            <p className="note">No quizzes yet. Quizzes arrive in Week 3.</p>
          )}
        </div>
      </div>
    </section>
  );
}
