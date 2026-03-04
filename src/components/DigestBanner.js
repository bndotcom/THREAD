import React, { useState } from 'react';
import axios from 'axios';
import './DigestBanner.css';

function DigestBanner({ threads, lifelineMode }) {
  const [digest, setDigest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const generateDigest = async () => {
    setLoading(true);
    
    try {
      // Get recent messages from all threads
      const recentMessages = threads.flatMap(thread => 
        thread.messages.slice(-5).map(msg => ({
          thread: thread.name,
          sender: msg.sender,
          text: msg.text,
          time: msg.time
        }))
      ).slice(-15); // Last 15 messages across all threads

      // If no recent messages, show simple digest
      if (recentMessages.length === 0) {
        setDigest("No new messages since your last digest.");
        setLoading(false);
        return;
      }

      // Try OpenRouter API if online and not in lifeline mode
      if (!lifelineMode && process.env.REACT_APP_OPENROUTER_API_KEY) {
        try {
          const response = await axios.post(
            process.env.REACT_APP_OPENROUTER_URL,
            {
              model: process.env.REACT_APP_DIGEST_MODEL,
              messages: [
                {
                  role: "system",
                  content: "You are a digest generator. Summarize recent messages in 3-4 bullet points. Be warm and friendly. Include who said what and any action items. Use emojis occasionally."
                },
                {
                  role: "user",
                  content: `Summarize these recent messages:\n${JSON.stringify(recentMessages, null, 2)}`
                }
              ],
              max_tokens: 150,
              temperature: 0.3
            },
            {
              headers: {
                'Authorization': `Bearer ${process.env.REACT_APP_OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json'
              }
            }
          );

          if (response.data && response.data.choices) {
            setDigest(response.data.choices[0].message.content);
            setLoading(false);
            return;
          }
        } catch (apiError) {
          console.log('API failed, using fallback', apiError);
          // Fall through to fallback digest
        }
      }

      // Fallback digest generator (works offline, always free)
      const fallbackDigest = generateFallbackDigest(recentMessages);
      setDigest(fallbackDigest);
      
    } catch (error) {
      console.error('Digest generation error:', error);
      setDigest("Your threads are quiet. Check back later for updates.");
    }
    
    setLoading(false);
  };

  // Fallback digest generator - zero cost, always works
  const generateFallbackDigest = (messages) => {
    if (messages.length === 0) return "No recent activity.";
    
    const updates = [];
    const threads = {};
    
    // Group by thread
    messages.forEach(msg => {
      if (!threads[msg.thread]) {
        threads[msg.thread] = [];
      }
      threads[msg.thread].push(msg);
    });
    
    // Generate summary per thread
    Object.keys(threads).forEach(threadName => {
      const threadMessages = threads[threadName];
      const lastMsg = threadMessages[threadMessages.length - 1];
      const hasQuestion = threadMessages.some(m => m.text.includes('?'));
      const uniqueSenders = [...new Set(threadMessages.map(m => m.sender))];
      
      let summary = `📌 **${threadName}**: `;
      
      if (threadMessages.length === 1) {
        summary += `${lastMsg.sender}: "${lastMsg.text.substring(0, 30)}${lastMsg.text.length > 30 ? '...' : ''}"`;
      } else {
        summary += `${uniqueSenders.length} people • `;
        if (hasQuestion) {
          summary += `Question from ${threadMessages.find(m => m.text.includes('?'))?.sender} • `;
        }
        summary += `Last: ${lastMsg.sender}`;
      }
      
      updates.push(summary);
    });
    
    // Add action items
    const questions = messages.filter(m => m.text.includes('?'));
    if (questions.length > 0) {
      updates.push(`❓ ${questions.length} question${questions.length > 1 ? 's' : ''} need${questions.length === 1 ? 's' : ''} your reply`);
    }
    
    return updates.join('\n\n');
  };

  return (
    <div className="digest-container">
      <div className="digest-header" onClick={() => setExpanded(!expanded)}>
        <span className="digest-icon">📋</span>
        <span className="digest-title">Today's Digest</span>
        <span className="digest-time">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        <span className={`digest-toggle ${expanded ? 'expanded' : ''}`}>▼</span>
      </div>
      
      {expanded && (
        <div className="digest-content">
          {!digest && !loading && (
            <button 
              className="digest-generate-btn"
              onClick={generateDigest}
              disabled={loading}
            >
              Generate Summary
            </button>
          )}
          
          {loading && (
            <div className="digest-loading">
              <div className="loader"></div>
              <p>Summarizing your threads...</p>
            </div>
          )}
          
          {digest && !loading && (
            <div className="digest-text">
              <div className="digest-message">
                {digest.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <button 
                className="digest-refresh"
                onClick={generateDigest}
                title="Refresh digest"
              >
                ↻
              </button>
            </div>
          )}
          
          {lifelineMode && (
            <div className="digest-lifeline-note">
              🔸 Digest generated offline
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DigestBanner;