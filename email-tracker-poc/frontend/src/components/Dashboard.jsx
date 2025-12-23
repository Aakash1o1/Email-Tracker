// frontend/src/components/Dashboard.jsx
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function Dashboard() {
  const [sentEmails, setSentEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [trackingActions, setTrackingActions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSentEmails();
  }, []);

  const fetchSentEmails = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('sent_emails')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error('Error fetching sent emails:', error);
    else {
      setSentEmails(data);
      if (data && data.length > 0) {
        handleSelectEmail(data[0]);
      } else {
        setIsLoading(false);
      }
    }
  };

  const handleSelectEmail = async (email) => {
    setSelectedEmail(email);
    setTrackingActions([]);
    setIsLoading(true);

    const { data, error } = await supabase.functions.invoke('status', {
      body: { email_id: email.email_id },
    });
    if (error) alert(`Error fetching history: ${error.message}`);
    else if (data && data[0]) {
      setTrackingActions(data[0].actions);
    }
    setIsLoading(false);
  };

  const openEvents = trackingActions.filter(a => a.action_type === 'opened' || a.action_type === 'forwarded');
  const forwardCount = trackingActions.filter(a => a.action_type === 'forwarded').length;
  const lastOpened = openEvents.length > 0 ? new Date(Math.max(...openEvents.map(e => new Date(e.timestamp)))) : null;

  return (
    <div className="dashboard-main-content">
      <div className="sent-list-panel">
        <h2>Sent Emails</h2>
        {sentEmails.map(email => (
          <div key={email.id} className={`sent-item ${selectedEmail?.id === email.id ? 'active' : ''}`} onClick={() => handleSelectEmail(email)}>
            <div className="sent-item-details">
              <p className="recipient">Recipient: {email.recipient}</p>
              <p className="subject">Subject: {email.subject}</p>
            </div>
            <div className="arrow">{'>'}</div>
          </div>
        ))}
        {sentEmails.length === 0 && !isLoading && <p>No emails sent yet. Go to the Compose tab to send your first one.</p>}
      </div>
      <div className="details-panel">
        {isLoading ? <p>Loading details...</p> : selectedEmail ? (
          <>
            <h2>Email Details</h2>
            <section className="details-section">
              <h3>Tracking Information</h3>
              <div className="tracking-info-grid">
                <span>Opens</span><span>{openEvents.length}</span>
                <span>Forwards</span><span>{forwardCount}</span>
                <span>Last Opened</span><span>{lastOpened ? lastOpened.toLocaleString() : 'N/A'}</span>
              </div>
            </section>
            <section className="details-section">
              <h3>Open Timestamps</h3>
              <ul className="timeline">
                {openEvents.length > 0 ? openEvents.map((action, index) => (
                  <li key={index}>{new Date(action.timestamp).toLocaleString()}</li>
                )) : <li>No opens recorded yet.</li>}
              </ul>
              <button className="btn-refresh" onClick={() => handleSelectEmail(selectedEmail)}>Refresh Tracking</button>
            </section>
            <section className="details-section">
              <h3>Email Content</h3>
              <div className="email-content-box" dangerouslySetInnerHTML={{ __html: selectedEmail.body }}></div>
            </section>
          </>
        ) : (
          <div className="no-selection"><p>Select an email from the list to see its details.</p></div>
        )}
      </div>
    </div>
  );
}