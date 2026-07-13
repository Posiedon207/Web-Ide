import React, { useState, useEffect, useRef } from 'react';

// ─── Types & Interfaces ──────────────────────────────────────────────────────
interface TreeNode {
  id: number;
  value: number;
  x: number;
  y: number;
  z: number;
}

interface TreeEdge {
  from: number;
  to: number;
}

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

// ─── Technical Marquee ────────────────────────────────────────────────────────
function TechnicalMarquee({ terms, speed = 20, reverse = false }: { terms: string[]; speed?: number; reverse?: boolean }) {
  return (
    <div className={`tech-marquee-container ${reverse ? 'marquee-reverse' : ''}`} aria-hidden="true">
      <div className="tech-marquee-track" style={{ animationDuration: `${speed}s` }}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="tech-marquee-group">
            {terms.map((term, i) => (
              <span key={i} className="tech-marquee-item">
                <span className="marquee-dot">//</span> {term}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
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

// ─── 3D Holographic BST Visualizer Component ─────────────────────────────────
function BstVisualizer3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number>(0);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Tree nodes definition in 3D coordinate space
  const nodes: TreeNode[] = [
    { id: 50, value: 50, x: 0, y: 100, z: 0 },
    { id: 25, value: 25, x: -90, y: 10, z: 20 },
    { id: 75, value: 75, x: 90, y: 10, z: -20 },
    { id: 12, value: 12, x: -140, y: -80, z: 40 },
    { id: 42, value: 42, x: -40, y: -80, z: 0 },
    { id: 60, value: 60, x: 40, y: -80, z: -20 },
    { id: 90, value: 90, x: 140, y: -80, z: -40 }
  ];

  const edges: TreeEdge[] = [
    { from: 50, to: 25 },
    { from: 50, to: 75 },
    { from: 25, to: 12 },
    { from: 25, to: 42 },
    { from: 75, to: 60 },
    { from: 75, to: 90 }
  ];

  // Capture scroll positioning relative to viewport height
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY;
      const progress = Math.min(scrollPos / 600, 1.0); // Map first 600px of scroll to 0.0 - 1.0
      scrollRef.current = progress;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track mouse coordinates over the container
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current = { x: 0, y: 0 };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = canvas.width = 600;
    let height = canvas.height = 450;

    // Handle high DPI displays
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      width = canvas.width;
      height = canvas.height;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    // Initial rotation angles
    let angleY = 0;
    let angleX = 0;
    let autoRotAngle = 0;

    const render = () => {
      const logicWidth = width / window.devicePixelRatio;
      const logicHeight = height / window.devicePixelRatio;
      ctx.clearRect(0, 0, logicWidth, logicHeight);

      // Scroll progress mapping (0.0 to 1.0)
      const progress = scrollRef.current;

      // Slowly increment auto rotation
      autoRotAngle += 0.003;

      // Mouse-linked rotation targeting
      const targetAngleY = autoRotAngle + (mouseRef.current.x * 0.002);
      const targetAngleX = (mouseRef.current.y * 0.002);

      // Smooth interpolation
      angleY += (targetAngleY - angleY) * 0.08;
      angleX += (targetAngleX - angleX) * 0.08;

      // Traversal step thresholds:
      // Search Key: 42
      // Path: 50 -> 25 -> 42
      const step1_active = progress > 0.05;  // Node 50 comparing
      const step1_chosen = progress > 0.25;  // Edge 50->25 active
      const step2_chosen = progress > 0.60;  // Edge 25->42 active
      const step3_active = progress > 0.75;  // Node 42 reached (glowing found)

      // Project 3D nodes into 2D screenspace
      const projectedNodes = nodes.map(node => {
        // Yaw (Y-axis rotation)
        const x1 = node.x * Math.cos(angleY) - node.z * Math.sin(angleY);
        const z1 = node.x * Math.sin(angleY) + node.z * Math.cos(angleY);

        // Pitch (X-axis rotation)
        const y2 = node.y * Math.cos(angleX) - z1 * Math.sin(angleX);
        const z2 = node.y * Math.sin(angleX) + z1 * Math.cos(angleX);

        // Perspective Projection
        const dist = 320;
        const scale = dist / (dist + z2);

        // Center on screen
        const px = (logicWidth / 2) + (x1 * scale);
        const py = (logicHeight / 2) - (y2 * scale);

        return {
          ...node,
          px,
          py,
          scale,
          z: z2 // Keep depth for sorting if needed
        };
      });

      // ─── 1. Draw Edges ─────────────────────────────────────────────────────
      edges.forEach(edge => {
        const fromNode = projectedNodes.find(n => n.id === edge.from);
        const toNode = projectedNodes.find(n => n.id === edge.to);
        if (!fromNode || !toNode) return;

        // Determine if edge is part of the traversal search path
        let isPathActive = false;
        if (edge.from === 50 && edge.to === 25 && step1_chosen) {
          isPathActive = true;
        } else if (edge.from === 25 && edge.to === 42 && step2_chosen) {
          isPathActive = true;
        }

        ctx.beginPath();
        ctx.moveTo(fromNode.px, fromNode.py);
        ctx.lineTo(toNode.px, toNode.py);

        if (isPathActive) {
          // Glow effect for active path
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.9)';
          ctx.lineWidth = 4 * fromNode.scale;
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#06b6d4';
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 1.5 * fromNode.scale;
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      });

      // ─── 2. Draw Nodes ─────────────────────────────────────────────────────
      projectedNodes.forEach(node => {
        const radius = 24 * node.scale;

        // State validation for styling highlights
        let isHighlighted = false;
        let isCurrent = false;
        let isTargetFound = false;

        if (node.id === 50 && step1_active) {
          isHighlighted = true;
          isCurrent = !step1_chosen;
        } else if (node.id === 25 && step1_chosen) {
          isHighlighted = true;
          isCurrent = !step2_chosen;
        } else if (node.id === 42 && step2_chosen) {
          isHighlighted = true;
          isCurrent = true;
          if (step3_active) {
            isTargetFound = true;
          }
        }

        // Draw pulsing glow for target node
        if (isTargetFound) {
          const pulse = 1 + Math.sin(Date.now() * 0.006) * 0.25;
          const grad = ctx.createRadialGradient(node.px, node.py, radius * 0.8, node.px, node.py, radius * 2.2 * pulse);
          grad.addColorStop(0, 'rgba(6, 182, 212, 0.4)');
          grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(node.px, node.py, radius * 2.2 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw node background (dark glassmorphic circle)
        ctx.beginPath();
        ctx.arc(node.px, node.py, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(10, 16, 32, 0.85)';
        ctx.fill();

        // Draw node border
        ctx.beginPath();
        ctx.arc(node.px, node.py, radius, 0, Math.PI * 2);
        if (isTargetFound) {
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 3;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#06b6d4';
        } else if (isCurrent) {
          ctx.strokeStyle = '#6366f1';
          ctx.lineWidth = 2.5;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#6366f1';
        } else if (isHighlighted) {
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
          ctx.lineWidth = 2;
          ctx.shadowBlur = 0;
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = 1;
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset

        // Draw text inside node
        ctx.fillStyle = isHighlighted ? '#ffffff' : '#94a3b8';
        ctx.font = `bold ${Math.max(10, Math.floor(13 * node.scale))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.value.toString(), node.px, node.py);
      });

      // ─── 3. Draw HUD Overlay ───────────────────────────────────────────────
      // HUD container box (top-left)
      ctx.fillStyle = 'rgba(13, 20, 38, 0.65)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      
      const hudX = 20;
      const hudY = 20;
      const hudW = 220;
      const hudH = 105;
      
      // Glass border draw
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(hudX, hudY, hudW, hudH, 8) : ctx.rect(hudX, hudY, hudW, hudH);
      ctx.fill();
      ctx.stroke();

      // HUD Title
      ctx.fillStyle = '#6366f1';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('⚡ CYBERNETIC BST SEARCH', hudX + 12, hudY + 18);

      // Target Key
      ctx.fillStyle = '#94a3b8';
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.fillText('TARGET KEY: ', hudX + 12, hudY + 36);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.fillText('42', hudX + 90, hudY + 36);

      // Comparison status based on scroll position
      let cmpText = 'SCROLL TO INITIATE';
      let actText = 'WAITING...';
      let actColor = '#64748b';

      if (step3_active) {
        cmpText = 'COMP: 42 == 42';
        actText = 'FOUND IN 3 STEPS!';
        actColor = '#10b981';
      } else if (step2_chosen) {
        cmpText = 'COMP: 42 (target) > 25';
        actText = 'ACTION: BRANCH_RIGHT';
        actColor = '#06b6d4';
      } else if (step1_chosen) {
        cmpText = 'COMP: 42 (target) < 50';
        actText = 'ACTION: BRANCH_LEFT';
        actColor = '#06b6d4';
      } else if (step1_active) {
        cmpText = 'COMPARE: root [50]';
        actText = 'EVALUATING...';
        actColor = '#a5b4fc';
      }

      ctx.fillStyle = '#94a3b8';
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.fillText(cmpText, hudX + 12, hudY + 56);

      ctx.fillStyle = actColor;
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.fillText(actText, hudX + 12, hudY + 76);

      // HUD Instruction at bottom
      ctx.fillStyle = '#475569';
      ctx.font = '7px "Outfit", sans-serif';
      ctx.fillText('SCROLL DOWN TO PROGRESS TRAVERSAL', hudX + 12, hudY + 92);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="bst-canvas-container"
    >
      <canvas ref={canvasRef} className="bst-canvas" />
    </div>
  );
}

// ─── Code Preview Block ──────────────────────────────────────────────────────
function CodePreview() {
  const code = useTypewriter(
    `public class BinarySearch {\n  public static int search(int[] arr, int t) {\n    int lo = 0, hi = arr.length - 1;\n    while (lo <= hi) {\n      int mid = lo + (hi - lo) / 2;\n      if (arr[mid] == t) return mid;\n      else if (arr[mid] < t) lo = mid + 1;\n      else hi = mid - 1;\n    }\n    return -1;\n  }\n}`,
    25, 600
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
interface ChapterProps {
  number: string;
  title: string;
  children: React.ReactNode;
  accent: string;
}

function Chapter({ number, title, children, accent }: ChapterProps) {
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
interface LandingProps {
  onEnter: () => void;
}

export default function Landing({ onEnter }: LandingProps) {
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

      {/* ─── Brutalist Grid Background Lines & Intersections ────────── */}
      <div className="grid-lines-bg" aria-hidden="true">
        <div className="v-grid-line v-grid-line-25" />
        <div className="v-grid-line v-grid-line-50" />
        <div className="v-grid-line v-grid-line-75" />
        
        {/* Intersection marker nodes */}
        <div className="grid-intersection intersection-1" />
        <div className="grid-intersection intersection-2" />
        <div className="grid-intersection intersection-3" />
        <div className="grid-intersection intersection-4" />
      </div>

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

        {/* 3D Holographic BST Visualizer replaces the simple static preview */}
        <div className="hero-preview" style={{ transform: `translateY(${scrollY * 0.08}px)` }}>
          <BstVisualizer3D />
        </div>

        <div className="scroll-indicator" style={{ opacity: scrollY > 100 ? 0 : 1 }}>
          <div className="scroll-mouse">
            <div className="scroll-wheel" />
          </div>
          <span>Scroll to traverse tree</span>
        </div>
      </section>

      <TechnicalMarquee terms={['.Compilation', '.Complexity', '.Data_Structures', '.Memory_Complexity', '.Algorithm', '.Big_O', '.Binary_Tree', '.Recursion', '.Dynamic_Programming', '.Java_JVM']} />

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
        <Chapter number="01" title="The Problem" accent="#ef4444">
          <p>You're grinding LeetCode. You switch to a local IDE. You set up a project. You configure the JDK. You write boilerplate. You compile. You run. You realize you forgot to save. <strong className="text-red-accent">Sound familiar?</strong></p>
          <div className="story-visual problem-visual">
            <div className="pain-item">📁 Project setup</div>
            <div className="pain-item">⚙️ JDK Configuration</div>
            <div className="pain-item">📄 Boilerplate Code</div>
            <div className="pain-item dead">💀 Lost Progress</div>
          </div>
        </Chapter>

        <Chapter number="02" title="The Vision" accent="#06b6d4">
          <p>What if your IDE lived in the cloud? What if it remembered every keystroke? What if you could open a tab, write a Binary Search, and it was <strong className="text-cyan-accent">just there</strong> — waiting for you — next time you came back?</p>
          <div className="story-visual vision-visual">
            <div className="vision-ring" />
            <div className="vision-core">Your Code<br /><span>Always.</span></div>
          </div>
        </Chapter>

        <Chapter number="03" title="The Solution" accent="#6366f1">
          <p>CodeForge. A web IDE that lives in your browser. Monaco Editor. IndexedDB persistence. MongoDB Atlas cloud sync. Dark obsidian theme. No setup. No configuration. <strong className="text-accent">Just code.</strong></p>
          
          {/* Re-located CodePreview block fits the story solution context perfectly */}
          <div className="story-visual" style={{ marginTop: '2rem', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
            <CodePreview />
          </div>

          <div className="hero-actions" style={{ marginTop: '2.5rem' }}>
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

      <TechnicalMarquee terms={['.IntelliSense', '.Persistence', '.Offline_First', '.Obsidian_Theme', '.IndexedDB', '.Vercel_Deploy', '.Atlas_Sync', '.Glassmorphism', '.Monaco_Editor']} speed={30} reverse />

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
