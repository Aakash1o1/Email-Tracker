// frontend/src/components/Compose.jsx
import { useState } from 'react';
import ReactQuill from 'react-quill';
import { supabase } from '../supabaseClient';
import { v4 as uuidv4 } from 'uuid';

export default function Compose({ user }) {
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePrepareAndSend = async () => {
    // ... This function's logic remains exactly the same
    setIsLoading(true);
    const emailId = uuidv4();
    const trackingUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/track`;
    const pixel = `<img src="${trackingUrl}?email_id=${emailId}" width="1" height="1" alt="" />`;
    const finalHtml = body + pixel;
    const { error } = await supabase.from('sent_emails').insert({
      user_id: user.id,
      email_id: emailId,
      recipient: recipient,
      subject: subject,
      body: body,
    });
    if (error) {
      alert(`Error saving email: ${error.message}`);
    } else {
      const container = document.createElement('div');
      container.innerHTML = finalHtml;
      document.body.appendChild(container);
      const range = document.createRange();
      range.selectNodeContents(container);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      document.execCommand('copy');
      window.getSelection().removeAllRanges();
      document.body.removeChild(container);
      alert('Email prepared and copied to clipboard! You can now switch to the Dashboard to see it.');
      setRecipient('');
      setSubject('');
      setBody('');
    }
    setIsLoading(false);
  };

  return (
    <div className="compose-shell">
      <main className="composer-view">
        <h2>Compose New Tracked Email</h2>
        <input type="email" placeholder="Recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="input-field dark-input" />
        <input type="text" placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field dark-input" />
        <ReactQuill theme="snow" value={body} onChange={setBody} className="editor" />
        <button onClick={handlePrepareAndSend} disabled={isLoading} className="btn-prepare">
          {isLoading ? 'Preparing...' : 'Prepare & Copy to Clipboard'}
        </button>
      </main>
    </div>
  );
}