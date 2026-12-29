export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer
      className="site-footer relative z-10"
      style={compact ? { marginTop: '2rem', padding: '1.5rem 1.5rem' } : undefined}
    >
      <div className="footer-container">
        <div className="footer-brand">
          <strong>DevBlueprint</strong> — Smart Project Scoping &amp; Estimation
        </div>

        <div className="footer-links">
          <a href="/user-login.html">Client Login</a>
          <a href="/admin-login.html">Admin Login</a>
          <a href="https://codewithabdal.com" target="_blank" rel="noopener noreferrer">
            Portfolio
          </a>
        </div>

        <div className="footer-credit">
          Made with ❤️ by{' '}
          <a href="https://codewithabdal.com" target="_blank" rel="noopener noreferrer">
            codewithabdal.com
          </a>{' '}
          &copy; 2026
        </div>
      </div>
    </footer>
  );
}
