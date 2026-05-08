import { useState, useEffect, useRef } from 'react';

// ─── Utility: Intersection Observer Hook ─────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setIsInView(true);
    }, { threshold });
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, isInView };
}

// ─── Floating Particles Background ───────────────────────────────────────────
function Particles() {
  return (
    <div className="particles-container" aria-hidden="true">
      {Array.from({ length: 40 }).map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 8}s`,
            animationDuration: `${6 + Math.random() * 10}s`,
            width: `${2 + Math.random() * 3}px`,
            height: `${2 + Math.random() * 3}px`,
            opacity: 0.15 + Math.random() * 0.35,
          }}
        />
      ))}
    </div>
  );
}

// ─── Typewriter Hook ─────────────────────────────────────────────────────────
function useTypewriter(text: string, speed = 50, startDelay = 0) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(t);
  }, [startDelay]);
  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed, started]);
  return displayed;
}

// ─── Glitch Text ─────────────────────────────────────────────────────────────
function GlitchText({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span className={`glitch-text ${className}`} data-text={children}>
      {children}
    </span>
  );
}

// ─── Animated Counter ────────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const { ref, isInView } = useInView(0.5);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = target / 40;
    const interval = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(interval); }
      else setCount(Math.floor(start));
    }, 30);
    return () => clearInterval(interval);
  }, [isInView, target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

// ─── Neon Button ─────────────────────────────────────────────────────────────
function NeonButton({ children, primary = false, onClick }: { children: React.ReactNode; primary?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`neon-btn ${primary ? 'neon-btn-primary' : 'neon-btn-secondary'}`}
    >
      <span className="neon-btn-text">{children}</span>
      {primary && <span className="neon-btn-glow" />}
    </button>
  );
}

// ─── Feature Card ────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, delay }: { icon: string; title: string; desc: string; delay: number }) {
  const { ref, isInView } = useInView(0.2);
  return (
    <div
      ref={ref}
      className="feature-card"
      style={{
        transitionDelay: `${delay}ms`,
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.95)',
      }}
    >
      <div className="feature-icon">{icon}</div>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-desc">{desc}</p>
      <div className="feature-glow" />
    </div>
  );
}

// ─── Code Preview Block ──────────────────────────────────────────────────────
function CodePreview() {
  const code = useTypewriter(
    `public class BinarySearch {\n  public static int search(int[] arr, int t) {\n    int lo = 0, hi = arr.length - 1;\n    while (lo <= hi) {\n      int mid = lo + (hi - lo) / 2;\n      if (arr[mid] == t) return mid;\n      else if (arr[mid] < t) lo = mid + 1;\n      else hi = mid - 1;\n    }\n    return -1;\n  }\n}`,
    25, 1200
  );

  return (
    <div className="code-preview">
      <div className="code-header">
        <div className="code-dots">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
        </div>
        <span className="code-filename">BinarySearch.java</span>
      </div>
      <pre className="code-body">
        <code>{code}<span className="cursor-blink">|</span></code>
      </pre>
    </div>
  );
}

// ─── Story Chapter ───────────────────────────────────────────────────────────
function Chapter({ number, title, children, accent }: { number: string; title: string; children: React.ReactNode; accent: string }) {
  const { ref, isInView } = useInView(0.15);
  return (
    <section
      ref={ref}
      className="chapter"
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0)' : 'translateY(60px)',
      }}
    >
      <div className="chapter-label" style={{ color: accent }}>
        <span className="chapter-line" style={{ background: accent }} />
        CHAPTER {number}
      </div>
      <h2 className="chapter-title">{title}</h2>
      <div className="chapter-content">{children}</div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// LANDING PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function Landing({ onEnter }: { onEnter: () => void }) {
  const [scrollY, setScrollY] = useState(0);
  const heroTitle = useTypewriter('CodeForge', 80, 300);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-root">
      <Particles />

      {/* ─── Sticky Nav ─────────────────────────────────────────────── */}
      <nav className={`landing-nav ${scrollY > 80 ? 'nav-scrolled' : ''}`}>
        <div className="nav-logo">
          <span className="nav-logo-icon">⌘</span>
          <span className="nav-logo-text">CodeForge</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#story">Story</a>
          <a href="#stats">Stats</a>
          <NeonButton primary onClick={onEnter}>Launch IDE →</NeonButton>
        </div>
      </nav>

      {/* ─── Hero Section ───────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg-grid" aria-hidden="true" />
        <div
          className="hero-ambient-blob blob-1"
          style={{ transform: `translate(${scrollY * 0.05}px, ${scrollY * 0.02}px)` }}
        />
        <div
          className="hero-ambient-blob blob-2"
          style={{ transform: `translate(${-scrollY * 0.03}px, ${scrollY * 0.04}px)` }}
        />

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot" /> Open Source · Built for DSA
          </div>
          <h1 className="hero-title">
            <GlitchText>{heroTitle}</GlitchText>
          </h1>
          <p className="hero-subtitle">
            The immersive web IDE built for mastering Java and Data Structures.
            <br />
            <span className="hero-highlight">Write. Compile. Conquer.</span>
          </p>
          <div className="hero-actions">
            <NeonButton primary onClick={onEnter}>Open the IDE</NeonButton>
            <NeonButton onClick={() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore the Story ↓
            </NeonButton>
          </div>
        </div>

        <div className="hero-preview" style={{ transform: `translateY(${scrollY * 0.15}px)` }}>
          <CodePreview />
        </div>

        <div className="scroll-indicator" style={{ opacity: scrollY > 100 ? 0 : 1 }}>
          <div className="scroll-mouse">
            <div className="scroll-wheel" />
          </div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ─── Features Bento Grid ────────────────────────────────────── */}
      <section id="features" className="features-section">
        <div className="section-header">
          <span className="section-tag">FEATURES</span>
          <h2 className="section-title">Everything you need.<br /><span className="text-gradient">Nothing you don't.</span></h2>
        </div>
        <div className="features-grid">
          <FeatureCard icon="✦" title="Monaco Editor" desc="The same engine that powers VS Code. Syntax highlighting, IntelliSense, and smooth editing." delay={0} />
          <FeatureCard icon="⚡" title="Instant Tabs" desc="Create, rename, and switch between unlimited files with zero latency persistence." delay={100} />
          <FeatureCard icon="☁" title="Cloud Sync" desc="Every keystroke is saved locally. Sync to MongoDB Atlas with one click." delay={200} />
          <FeatureCard icon="🔒" title="Offline-First" desc="Works entirely offline via IndexedDB. Your code never leaves your device unless you want it to." delay={300} />
          <FeatureCard icon="🎨" title="Dark Obsidian Theme" desc="A meticulously crafted dark theme with glassmorphism and neon accents. Easy on the eyes." delay={400} />
          <FeatureCard icon="🚀" title="Vercel Deploy" desc="One-click deployment to Vercel with serverless MongoDB backend. Zero infrastructure." delay={500} />
        </div>
      </section>

      {/* ─── Interactive Story ──────────────────────────────────────── */}
      <section id="story" className="story-section">
        <Chapter number="01" title="The Problem" accent="#FF006E">
          <p>You're grinding LeetCode. You switch to a local IDE. You set up a project. You configure the JDK. You write boilerplate. You compile. You run. You realize you forgot to save. <strong className="text-red-accent">Sound familiar?</strong></p>
          <div className="story-visual problem-visual">
            <div className="pain-item">📁 Project setup</div>
            <div className="pain-item">⚙️ JDK Configuration</div>
            <div className="pain-item">📄 Boilerplate Code</div>
            <div className="pain-item dead">💀 Lost Progress</div>
          </div>
        </Chapter>

        <Chapter number="02" title="The Vision" accent="#00FFFF">
          <p>What if your IDE lived in the cloud? What if it remembered every keystroke? What if you could open a tab, write a Binary Search, and it was <strong className="text-cyan-accent">just there</strong> — waiting for you — next time you came back?</p>
          <div className="story-visual vision-visual">
            <div className="vision-ring" />
            <div className="vision-core">Your Code<br /><span>Always.</span></div>
          </div>
        </Chapter>

        <Chapter number="03" title="The Solution" accent="#5E6AD2">
          <p>CodeForge. A web IDE that lives in your browser. Monaco Editor. IndexedDB persistence. MongoDB Atlas cloud sync. Dark obsidian theme. No setup. No configuration. <strong className="text-accent">Just code.</strong></p>
          <div className="hero-actions" style={{ marginTop: '2rem' }}>
            <NeonButton primary onClick={onEnter}>Start Coding Now →</NeonButton>
          </div>
        </Chapter>
      </section>

      {/* ─── Stats ──────────────────────────────────────────────────── */}
      <section id="stats" className="stats-section">
        <div className="section-header">
          <span className="section-tag">BY THE NUMBERS</span>
          <h2 className="section-title">Built for <span className="text-gradient">performance.</span></h2>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number"><AnimatedCounter target={0} suffix="ms" /></div>
            <div className="stat-label">Setup Time</div>
          </div>
          <div className="stat-card">
            <div className="stat-number"><AnimatedCounter target={100} suffix="%" /></div>
            <div className="stat-label">Offline Ready</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">∞</div>
            <div className="stat-label">Tabs & Files</div>
          </div>
          <div className="stat-card">
            <div className="stat-number"><AnimatedCounter target={1} suffix="" /></div>
            <div className="stat-label">Click Deploy</div>
          </div>
        </div>
      </section>

      {/* ─── Final CTA ──────────────────────────────────────────────── */}
      <section className="cta-section">
        <div className="cta-bg-glow" />
        <h2 className="cta-title">
          Ready to <GlitchText>forge</GlitchText> your code?
        </h2>
        <p className="cta-subtitle">No sign-up. No download. Just open and code.</p>
        <NeonButton primary onClick={onEnter}>Launch CodeForge →</NeonButton>
      </section>

      {/* ─── Footer ─────────────────────────────────────────────────── */}
      <footer className="landing-footer">
        <div className="footer-content">
          <span className="footer-brand">⌘ CodeForge</span>
          <span className="footer-copy">© 2026 · Built with Vite + React + Monaco</span>
          <a href="https://github.com/Posiedon207/Web-Ide" target="_blank" rel="noreferrer" className="footer-link">GitHub ↗</a>
        </div>
      </footer>
    </div>
  );
}
