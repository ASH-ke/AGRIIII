'use client';
import { useState, useRef, useEffect } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Namaskara! 👋 I am AgriSaarthi AI. Ask me anything about your farm, or attach a crop image for disease detection!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null); // { base64, type, previewUrl }
  const bottomRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      const base64 = dataUrl.split(',')[1];
      setImage({ base64, type: file.type, previewUrl: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function removeImage() {
    setImage(null);
  }

  async function sendMessage() {
    if ((!input.trim() && !image) || loading) return;

    const userText = input.trim() || '📷 Please analyze this crop image.';
    const sentImage = image;

    setInput('');
    setImage(null);
    setMessages(prev => [...prev, { role: 'user', text: userText, imageUrl: sentImage?.previewUrl }]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          imageBase64: sentImage?.base64 || null,
          imageType: sentImage?.type || null,
        })
      });

      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.reply || 'Sorry, something went wrong.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: '⚠️ Error: ' + err.message }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  return (
    <main style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>🌾 AgriSaarthi AI</h1>
        <p style={styles.subtitle}>Powered by Gemini · Your Smart Farm Advisor</p>
      </div>

      <div style={styles.chatBox}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
            <div style={msg.role === 'user' ? styles.userBubble : styles.botBubble}>
              {msg.imageUrl && (
                <img src={msg.imageUrl} alt="crop" style={styles.previewInBubble} />
              )}
              <span style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</span>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 12 }}>
            <div style={styles.botBubble}>🌱 Analyzing...</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Image preview strip above input */}
      {image && (
        <div style={styles.previewStrip}>
          <img src={image.previewUrl} alt="preview" style={styles.previewThumb} />
          <button onClick={removeImage} style={styles.removeBtn}>✕ Remove</button>
        </div>
      )}

      <div style={styles.inputArea}>
        <input
          type="file"
          accept="image/*"
          ref={fileRef}
          onChange={handleImageChange}
          style={{ display: 'none' }}
        />
        <button
          onClick={() => fileRef.current.click()}
          style={styles.imgBtn}
          title="Attach crop image"
        >
          📷
        </button>
        <input
          style={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={image ? 'Add a question about the image (optional)...' : 'Ask about your farm...'}
        />
        <button style={styles.button} onClick={sendMessage} disabled={loading}>
          {loading ? '...' : '➤'}
        </button>
      </div>
    </main>
  );
}

const styles = {
  page: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#1a3a1a', fontFamily: 'sans-serif' },
  header: { padding: '16px 20px', background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid #4CAF50', textAlign: 'center' },
  title: { color: '#8BC34A', margin: 0, fontSize: 24 },
  subtitle: { color: '#a8d5ba', margin: '4px 0 0', fontSize: 12 },
  chatBox: { flex: 1, overflowY: 'auto', padding: '20px 16px' },
  botBubble: { background: '#f0f0f0', color: '#222', padding: '10px 14px', borderRadius: '12px 12px 12px 2px', maxWidth: '75%', fontSize: 14, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 8 },
  userBubble: { background: '#4CAF50', color: '#fff', padding: '10px 14px', borderRadius: '12px 12px 2px 12px', maxWidth: '75%', fontSize: 14, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 8 },
  previewInBubble: { width: '100%', maxWidth: 200, borderRadius: 8, display: 'block' },
  previewStrip: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(76,175,80,0.3)' },
  previewThumb: { width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '2px solid #4CAF50' },
  removeBtn: { background: 'rgba(200,50,50,0.7)', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer' },
  inputArea: { padding: '12px 16px', background: 'rgba(0,0,0,0.4)', borderTop: '1px solid #4CAF50', display: 'flex', gap: 8, alignItems: 'center' },
  imgBtn: { background: 'rgba(76,175,80,0.15)', border: '1px solid #4CAF50', borderRadius: 10, width: 42, height: 42, fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, padding: '10px 14px', borderRadius: 24, border: '1px solid #4CAF50', background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: 14, outline: 'none' },
  button: { background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '50%', width: 42, height: 42, fontSize: 18, cursor: 'pointer' }
};