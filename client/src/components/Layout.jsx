import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

const links = [
  { to: '/', label: 'Typing', end: true },
  { to: '/learn', label: 'Learn' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/tutor', label: 'AI Tutor' },
  { to: '/progress', label: 'Progress' },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <aside>
        <div className="brand">
          <Logo size={38} />
          <div>
            CodeType AI<small>by ACME Computer Institute</small>
          </div>
        </div>

        <nav aria-label="Sections">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ubox">
          <div className="av">{user ? user.name[0].toUpperCase() : '?'}</div>
          <div>
            <b>{user ? user.name : 'Guest'}</b>
            <span>{user ? user.course : '2 free exercises'}</span>
          </div>
          {user ? (
            <button onClick={logout}>Logout</button>
          ) : (
            <Link className="btn-mini" to="/login">
              Login
            </Link>
          )}
        </div>
        <div className="foot">
          ACME Computer Institute
          <br />
          Gwalior, Madhya Pradesh
        </div>
      </aside>

      <main>
        <div className="mhead">
          <Logo size={32} />
          <div>
            CodeType AI<small>{user ? `Hi, ${user.name.split(' ')[0]}` : 'ACME Computer Institute, Gwalior'}</small>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
