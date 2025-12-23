// frontend/src/components/Auth.jsx
import { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault(); setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.error_description || error.message);
    setLoading(false);
  };

  const handleSignup = async (e) => {
    e.preventDefault(); setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) alert(error.error_description || error.message);
    else alert('Signup successful! Please check your email for a confirmation link.');
    setLoading(false);
  };
  return (
    <div className="auth-container">
      <h2>Welcome to Echo Tracker</h2>
      <p>Sign in or create an account to continue</p>
      <form>
        <input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
        <input type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
        <div className="auth-buttons">
          <button onClick={handleLogin} disabled={loading} className="btn-prepare">Sign In</button>
          <button onClick={handleSignup} disabled={loading} className="btn-check-status">Sign Up</button>
        </div>
      </form>
    </div>
  );
}