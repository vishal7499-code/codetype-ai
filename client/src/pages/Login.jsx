import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api';
import Logo from '../components/Logo.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile)) return setError('Enter a valid 10-digit mobile number.');
    setBusy(true);
    setError('');
    try {
      await login(mobile, password);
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
        <h2>Student login</h2>
        <p className="note">
          {state?.reason === 'guest-limit'
            ? 'Great work! You finished 2 exercises. Login to save your progress and keep practising.'
            : 'Login to save your typing and quiz progress.'}
        </p>
        <label className="fld">
          Mobile number
          <input inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} placeholder="10-digit mobile number" autoComplete="tel" />
        </label>
        <label className="fld">
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        <p className="err" role="alert">{error}</p>
        <button className="full" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        <p className="note center">
          New student? <Link to="/register" state={state}>Create an account</Link>
        </p>
        <p className="note center"><Link to="/">Back to typing</Link></p>
      </form>
    </div>
  );
}
