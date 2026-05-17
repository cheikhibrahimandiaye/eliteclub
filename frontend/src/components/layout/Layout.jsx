import Navbar from './Navbar';

const Layout = ({ children }) => (
  <div style={{ minHeight: '100vh', background: 'var(--bg-deep)', position: 'relative' }}>
    {/* Ambient glow top-left */}
    <div style={{
      position: 'fixed', top: '-200px', left: '-200px',
      width: '600px', height: '600px',
      background: 'radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)',
      pointerEvents: 'none', zIndex: 0,
    }} />
    {/* Ambient glow bottom-right */}
    <div style={{
      position: 'fixed', bottom: '-150px', right: '-150px',
      width: '500px', height: '500px',
      background: 'radial-gradient(circle, rgba(13,27,62,0.8) 0%, transparent 70%)',
      pointerEvents: 'none', zIndex: 0,
    }} />

    <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{
        flex: 1,
        width: '100%',
        maxWidth: '1280px',
        margin: '0 auto',
        padding: 'clamp(1.5rem, 4vw, 2.5rem) clamp(1rem, 3vw, 2rem)',
        boxSizing: 'border-box',
      }}>
        {children}
      </main>
    </div>
  </div>
);

export default Layout;
