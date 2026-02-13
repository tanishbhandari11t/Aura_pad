import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Zap, Users, Link2, Copy, Check } from 'lucide-react';

const generateRoomId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const CircuitLogo = () => (
  <svg
    viewBox="0 0 60 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ width: '32px', height: '32px', flexShrink: 0 }}
  >
    <defs>
      <filter id="smallGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#smallGlow)">
      <circle cx="30" cy="30" r="8" fill="#00ff41" />
      <circle cx="30" cy="8" r="5" fill="#00ff41" />
      <circle cx="52" cy="18" r="5" fill="#00ff41" />
      <circle cx="52" cy="42" r="5" fill="#00ff41" />
      <circle cx="30" cy="52" r="5" fill="#00ff41" />
      <circle cx="8" cy="42" r="5" fill="#00ff41" />
      <circle cx="8" cy="18" r="5" fill="#00ff41" />
      <line x1="30" y1="22" x2="30" y2="13" stroke="#00ff41" strokeWidth="2" />
      <line x1="36" y1="25" x2="47" y2="20" stroke="#00ff41" strokeWidth="2" />
      <line x1="36" y1="35" x2="47" y2="40" stroke="#00ff41" strokeWidth="2" />
      <line x1="30" y1="38" x2="30" y2="47" stroke="#00ff41" strokeWidth="2" />
      <line x1="24" y1="35" x2="13" y2="40" stroke="#00ff41" strokeWidth="2" />
      <line x1="24" y1="25" x2="13" y2="20" stroke="#00ff41" strokeWidth="2" />
    </g>
  </svg>
);

const StealthIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ width: '20px', height: '20px' }}>
    <path d="M12 5c-4.5 0-8 5-8 7s3.5 7 8 7 8-5 8-7-3.5-7-8-7z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="18" cy="4" r="1" fill="currentColor" opacity="0.8" />
    <circle cx="20" cy="6" r="0.5" fill="currentColor" opacity="0.6" />
  </svg>
);

function JoinScreen({ onJoin, error }) {
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setValidationError('');
    if (!username.trim()) { setValidationError('Username is required'); return; }
    if (!roomId.trim()) { setValidationError('Room ID is required'); return; }
    if (username.length < 2) { setValidationError('Username must be at least 2 characters'); return; }
    setIsLoading(true);
    try { await onJoin(roomId.trim().toUpperCase(), username.trim()); }
    finally { setIsLoading(false); }
  }, [roomId, username, onJoin]);

  const handleGenerateRoom = useCallback(() => {
    setRoomId(generateRoomId());
    setValidationError('');
  }, []);

  const handleCopyRoomId = useCallback(() => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [roomId]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div
        style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <CircuitLogo />
          <h1 className="logo-text" style={{ fontSize: '2.25rem' }}>
            <span className="aura">Aura</span>
            <span className="pad">Pad</span>
          </h1>
        </div>

        {/* Subtitle */}
        <p style={{ color: '#9ca3af', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.875rem', marginBottom: '32px' }}>
          Code, Chat and Collaborate. It's All in Sync.
        </p>

        {/* Form box */}
        <div style={{
          width: '100%',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid #4b5563',
          borderRadius: '16px',
          padding: '28px',
          marginBottom: '32px',
        }}>
          <form onSubmit={handleSubmit}>
            {/* Room ID */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', textAlign: 'left', fontSize: '0.875rem', color: '#d1d5db', fontFamily: "'JetBrains Mono', monospace", marginBottom: '6px' }}>
                Room ID
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  placeholder="Enter room ID"
                  className="neon-input"
                  style={{ width: '100%', boxSizing: 'border-box', paddingRight: '40px' }}
                  maxLength={12}
                />
                {roomId && (
                  <button
                    type="button"
                    onClick={handleCopyRoomId}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
                  >
                    {copied ? <Check style={{ width: '16px', height: '16px' }} /> : <Copy style={{ width: '16px', height: '16px' }} />}
                  </button>
                )}
              </div>
            </div>

            {/* Username */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', textAlign: 'left', fontSize: '0.875rem', color: '#d1d5db', fontFamily: "'JetBrains Mono', monospace", marginBottom: '6px' }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="neon-input"
                style={{ width: '100%', boxSizing: 'border-box' }}
                maxLength={20}
              />
            </div>

            {/* Error */}
            {(validationError || error) && (
              <motion.div
                style={{ padding: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.5)', borderRadius: '6px', color: '#f87171', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace", marginBottom: '16px' }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {validationError || error}
              </motion.div>
            )}

            {/* Button + Generate */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', paddingTop: '8px' }}>
              <motion.button
                type="submit"
                disabled={isLoading}
                className="neon-button"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 32px', fontSize: '0.875rem', fontWeight: 700 }}
                whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(0,255,65,0.4)' }}
                whileTap={{ scale: 0.97 }}
              >
                {isLoading ? (
                  <div className="spinner" />
                ) : (
                  <>
                    <Link2 style={{ width: '16px', height: '16px' }} />
                    JOIN ROOM
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={handleGenerateRoom}
                style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '0.875rem', fontFamily: "'JetBrains Mono', monospace", cursor: 'pointer', transition: 'color 0.2s' }}
                onMouseEnter={(e) => e.target.style.color = '#22c55e'}
                onMouseLeave={(e) => e.target.style.color = '#9ca3af'}
              >
                Generate Unique Room ID
              </button>
            </div>
          </form>
        </div>

        {/* Divider */}
        <div style={{ width: '100%', height: '1px', background: 'rgba(34,197,94,0.3)', marginBottom: '24px' }} />

        {/* Features - horizontal row centered */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d1d5db', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.875rem' }}>
            <Zap style={{ width: '16px', height: '16px', color: '#22c55e' }} />
            <span>Real-time Sync</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d1d5db', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.875rem' }}>
            <Users style={{ width: '16px', height: '16px', color: '#22c55e' }} />
            <span>Multi-user</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d1d5db', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.875rem' }}>
            <span style={{ color: '#22c55e' }}><StealthIcon /></span>
            <span>Stealth Mode</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default JoinScreen;
