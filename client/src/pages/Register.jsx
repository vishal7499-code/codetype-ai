import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api';
import Logo from '../components/Logo.jsx';

const COURSES = ['Basic Computer (BCC)', 'CPCT', 'DCA', 'PGDCA', 'Tally with GST', 'Web Development', 'Typing only'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: '', mobile: '', course: COURSES[0], password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: key === 'mobile' ? e.target.value.replace(/\D/g, '') : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[6-9]\d{9}$/.test(form.mobile)) return setError('Enter a valid 10-digit mobile number.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate(state?.from || '/', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="authpage">
      <form className="card authbox" onSubmit={submit} noValidate>
        <Logo size={44} />
        <h2>New student</h2>
        <p className="note">Create your account to save your progress on any lab computer.</p>
        <label className="fld">Full name<input value={form.name} onChange={set('name')} placeholder="e.g. Rahul Sharma" autoComplete="name" /></label>
        <label className="fld">Mobile number<input inputMode="numeric" maxLength={10} value={form.mobile} onChange={set('mobile')} placeholder="10-digit mobile number" autoComplete="tel" /></label>
        <label className="fld">
          Course
          <select value={form.course} onChange={set('course')}>
            {COURSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="fld">Password<input type="password" value={form.password} onChange={set('password')} placeholder="At least 6 characters" autoComplete="new-password" /></label>
        <p className="err" role="alert">{error}</p>
        <button className="full" disabled={busy}>{busy ? 'Creating account…' : 'Create account & continue'}</button>
        <p className="note center">
          Already registered? <Link to="/login" state={state}>Login</Link>
        </p>
      </form>
    </div>
  );
}
