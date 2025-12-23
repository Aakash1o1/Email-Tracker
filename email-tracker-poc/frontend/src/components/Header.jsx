// frontend/src/components/Header.jsx
import { supabase } from '../supabaseClient';

export default function Header({ user, view, setView }) {
  return (
    <header className="app-header">
      <div className="logo">★ MailTracker</div>
      <nav className="main-nav">
        <button onClick={() => setView('compose')} className={view === 'compose' ? 'active' : ''}>Compose</button>
        <button onClick={() => setView('dashboard')} className={view === 'dashboard' ? 'active' : ''}>Dashboard</button>
      </nav>
      <div className="user-controls">
        <div className="profile-icon" onClick={() => supabase.auth.signOut()}>
          {user.email.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}