// frontend/src/App.jsx
import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Auth from './components/Auth';
import Header from './components/Header';
import Compose from './components/Compose';
import Dashboard from './components/Dashboard';
import "./App.css"

function App() {
  const [session, setSession] = useState(null);
  const [view, setView] = useState('compose'); // Default view is now 'compose'

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  return (
    // <section className="container">

    <div className="app-wrapper">
      {!session ? (
        <Auth />
      ) : (
        <div className="dashboard-shell">
          <Header user={session.user} view={view} setView={setView} />
          {view === 'compose' ? <Compose user={session.user} /> : <Dashboard />}
        </div>
      )}
    </div>
      // </section>
  );
}

export default App;