import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import '../home.css';
import { useCatalogue } from '../lib/catalogue';
import { formatPrice } from '../data/products';

const TYPED = [
  'Websites that wow.',
  'Security you can trust.',
  'Software that scales.',
  'Solutions for everyday life.',
];

const MARQUEE = ['WEB DESIGN', 'CYBER SECURITY', 'BUSINESS SOFTWARE', 'DAILY SOLUTIONS', 'INNOVATE', 'BUILD', 'TRANSFORM'];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function Home() {
  const products = useCatalogue();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const siteRef = useRef<HTMLDivElement | null>(null);
  const [typed, setTyped] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState({ name: '', need: 'Website Designing', message: '' });

  // Animated network background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let points: { x: number; y: number; vx: number; vy: number }[] = [];
    let mx = -999;
    let my = -999;
    let frame = 0;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      points = [];
      const count = Math.min(90, Math.floor((width * height) / 17000));
      for (let i = 0; i < count; i += 1) {
        points.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
        });
      }
    };

    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.fillStyle = 'rgba(120,180,255,.8)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, 6.3);
        ctx.fill();
        for (let j = i + 1; j < points.length; j += 1) {
          const q = points[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const s = dx * dx + dy * dy;
          if (s < 14000) {
            ctx.strokeStyle = `rgba(70,140,255,${0.28 * (1 - s / 14000)})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        const a = p.x - mx;
        const b = p.y - my;
        const t = a * a + b * b;
        if (t < 22000) {
          ctx.strokeStyle = `rgba(255,226,26,${0.5 * (1 - t / 22000)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    if (reduced) {
      draw();
      cancelAnimationFrame(frame);
      window.addEventListener('resize', () => { resize(); draw(); cancelAnimationFrame(frame); });
      return () => {};
    }
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  // Typing headline
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(TYPED[0]);
      return;
    }
    let word = 0;
    let pos = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const current = TYPED[word];
      setTyped(current.slice(0, pos));
      if (!deleting && pos === current.length) {
        deleting = true;
        timer = window.setTimeout(tick, 1500);
        return;
      }
      if (deleting) {
        pos -= 1;
        if (pos < 0) {
          deleting = false;
          pos = 0;
          word = (word + 1) % TYPED.length;
        }
      } else {
        pos += 1;
      }
      timer = window.setTimeout(tick, deleting ? 35 : 70);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  // Reveal on scroll + counters
  useEffect(() => {
    const root = siteRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('on');
          entry.target.querySelectorAll<HTMLElement>('[data-n]').forEach((node) => {
            const target = Number(node.dataset.n || 0);
            const suffix = node.dataset.s || '';
            const step = Math.max(1, target / 50);
            let value = 0;
            const timer = window.setInterval(() => {
              value += step;
              if (value >= target) {
                value = target;
                window.clearInterval(timer);
              }
              node.textContent = `${Math.round(value)}${suffix}`;
            }, 30);
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );
    root.querySelectorAll('.rv').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Card spotlight
  const onCardMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const sendWhatsApp = () => {
    const text = `Hello TCN, I am ${form.name || 'a visitor'}. I need: ${form.need}. ${form.message}`;
    window.open(`https://wa.me/256753818025?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const marquee = [...MARQUEE, ...MARQUEE];

  return (
    <div className="tcn-site" ref={siteRef}>
      <canvas id="net" ref={canvasRef} />
      <div className="glow g1" />
      <div className="glow g2" />

      <nav>
        <div className="wrap">
          <Link className="logo" to="/">
            <i>TCN</i> Tucci Cyber Nation
          </Link>
          <ul>
            <li><button className="linklike" type="button" onClick={() => scrollToId('about')}>About</button></li>
            <li><button className="linklike" type="button" onClick={() => scrollToId('services')}>Services</button></li>
            <li><button className="linklike" type="button" onClick={() => scrollToId('store')}>Store</button></li>
            <li><button className="linklike" type="button" onClick={() => scrollToId('process')}>Process</button></li>
            <li><button className="linklike" type="button" onClick={() => scrollToId('team')}>Team</button></li>
            <li><Link to="/account">Library</Link></li>
          </ul>
          <button className="btn p nav-cta" type="button" onClick={() => scrollToId('contact')}>Get a Solution</button>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
        {menuOpen && (
          <div className="mobile-menu">
            {[
              ['about', 'About'],
              ['services', 'Services'],
              ['store', 'Store'],
              ['process', 'Process'],
              ['team', 'Team'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  scrollToId(id);
                }}
              >
                {label}
              </button>
            ))}
            <Link to="/account" onClick={() => setMenuOpen(false)}>Library</Link>
            <button
              className="btn p"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                scrollToId('contact');
              }}
            >
              Get a Solution
            </button>
          </div>
        )}
      </nav>

      <header id="home">
        <div className="wrap hero">
          <div>
            <span className="tag">● A TECH COMMUNITY · A SOLUTION HUB · A DIGITAL NATION</span>
            <h1>
              Tech Today.<br />A <em>Smarter</em> Tomorrow.
            </h1>
            <div className="type">{typed}</div>
            <p className="lead">
              We are software engineers building innovative tech solutions for individuals, businesses and our
              community. Innovate. Build. Transform.
            </p>
            <div className="cta">
              <button className="btn p" type="button" onClick={() => scrollToId('contact')}>Start Your Project →</button>
              <button className="btn o" type="button" onClick={() => scrollToId('services')}>Explore Services</button>
            </div>
          </div>
          <div className="orb">
            <svg viewBox="0 0 500 500">
              <defs>
                <radialGradient id="rg" cx="35%" cy="30%">
                  <stop offset="0" stopColor="#3b9bff" />
                  <stop offset=".6" stopColor="#0b2a75" />
                  <stop offset="1" stopColor="#030a1c" />
                </radialGradient>
              </defs>
              <circle cx="250" cy="250" r="150" fill="url(#rg)" stroke="#2f8cff" strokeOpacity=".6" />
              <g stroke="#6db3ff" strokeOpacity=".5" fill="none">
                <ellipse cx="250" cy="250" rx="150" ry="55" />
                <ellipse cx="250" cy="250" rx="150" ry="110" />
                <ellipse cx="250" cy="250" rx="55" ry="150" />
                <ellipse cx="250" cy="250" rx="110" ry="150" />
                <line x1="100" y1="250" x2="400" y2="250" />
              </g>
              <g className="spin">
                <ellipse cx="250" cy="250" rx="220" ry="70" fill="none" stroke="#ffe21a" strokeWidth="2" transform="rotate(-20 250 250)" />
                <circle cx="470" cy="250" r="8" fill="#ffe21a" />
              </g>
              <g className="spin spin2">
                <circle cx="250" cy="250" r="195" fill="none" stroke="#2f8cff" strokeDasharray="3 10" strokeOpacity=".7" />
                <circle cx="250" cy="55" r="6" fill="#6db3ff" />
                <circle cx="445" cy="250" r="5" fill="#ffe21a" />
              </g>
              <text x="250" y="272" textAnchor="middle" fontSize="64" fontWeight="900" fontStyle="italic" fill="#fff" stroke="#ffe21a" strokeWidth="1.5">
                TCN
              </text>
            </svg>
            <div className="chip" style={{ top: '6%', left: 0 }}>&lt;/&gt; <b>Web Design</b></div>
            <div className="chip" style={{ top: '42%', right: '-2%', animationDelay: '-2s' }}>🔒 <b>Cyber Security</b></div>
            <div className="chip" style={{ bottom: '6%', left: '6%', animationDelay: '-4s' }}>⚡ <b>Automation</b></div>
          </div>
        </div>
      </header>

      <div className="mq">
        <div>
          {marquee.map((item, index) => (
            <span key={`${item}-${index}`}>
              {item}<span>◆</span>
            </span>
          ))}
        </div>
      </div>

      <main>
        <section id="about">
          <div className="wrap split">
            <div className="rv">
              <div className="eyebrow">Who we are</div>
              <h2>Engineers building a <span className="hl">digital nation</span>.</h2>
              <p className="sub">
                TCN – Tucci Cyber Nation is a community of software engineers and a hub for practical solutions. From
                sharp, fast websites to secure systems and software that automates everyday work, we turn real
                problems into dependable technology.
              </p>
              <p className="sub">Have a tech problem? We’ve got the solution.</p>
              <div className="cta">
                <button className="btn p" type="button" onClick={() => scrollToId('contact')}>Talk to Us</button>
              </div>
            </div>
            <div className="stats rv">
              <div className="stat"><b data-n="4">0</b><span>Core Services</span></div>
              <div className="stat"><b data-n="100" data-s="%">0</b><span>Commitment to Quality</span></div>
              <div className="stat"><b data-n="24" data-s="/7">0</b><span>WhatsApp Support</span></div>
              <div className="stat"><b data-n="1">0</b><span>Nation, One Community</span></div>
            </div>
          </div>
        </section>

        <section id="services">
          <div className="wrap">
            <div className="rv">
              <div className="eyebrow">Our services</div>
              <h2>Everything you need to <span className="hl">grow in tech</span>.</h2>
            </div>
            <div className="grid4">
              <div className="card rv" onPointerMove={onCardMove}>
                <div className="ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" />
                  </svg>
                </div>
                <h3>Website Designing</h3>
                <div className="s">Modern. Fast. Responsive.</div>
                <p>Stunning, high-performance websites that look incredible on every screen and convert visitors into customers.</p>
              </div>
              <div className="card rv" onPointerMove={onCardMove}>
                <div className="ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" />
                    <rect x="9" y="10" width="6" height="5" rx="1" />
                  </svg>
                </div>
                <h3>Cyber Security</h3>
                <div className="s">Stay Safe. Stay Secure.</div>
                <p>Protect your data, systems and reputation with practical security that keeps threats out.</p>
              </div>
              <div className="card rv" onPointerMove={onCardMove}>
                <div className="ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M9 7V4h6v3M3 13h18" />
                  </svg>
                </div>
                <h3>Business Softwares</h3>
                <div className="s">Automate. Grow. Scale.</div>
                <p>Custom systems for sales, inventory, billing and operations that save time and scale with you.</p>
              </div>
              <div className="card rv" onPointerMove={onCardMove}>
                <div className="ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="12" rx="2" />
                    <path d="M9 9l-2 2 2 2M15 9l2 2-2 2M2 20h20" />
                  </svg>
                </div>
                <h3>Softwares for Daily Solutions</h3>
                <div className="s">Solve Problems. Live Better.</div>
                <p>Smart everyday tools and apps made to remove friction from your life and community.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="store">
          <div className="wrap">
            <div className="rv">
              <div className="eyebrow">The store</div>
              <h2>Digital products, <span className="hl">built to use</span>.</h2>
              <p className="sub">
                Kits, planners and tools made by TCN. This catalogue is loaded live from our Supabase catalogue —
                when a new product is published, it appears here.
              </p>
            </div>

            {products.length > 0 ? (
              <div className="store-grid">
                {products.map((product) => (
                  <Link key={product.slug} to={`/product/${product.slug}`} className="p-card">
                    <div className="p-cover">
                      <img src={product.cover} alt={`${product.title} cover`} loading="lazy" />
                    </div>
                    <div className="p-body">
                      <div className="p-top">
                        <span className="p-badge">{product.badge || (product.free ? 'Free' : 'Digital')}</span>
                        <span className="p-price">{formatPrice(product.price)}</span>
                      </div>
                      <h3>{product.title}</h3>
                      <p>{product.tagline}</p>
                      <div className="p-foot">
                        <span>{product.fileLabel}</span>
                        <span>View →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-empty">
                No products are published yet. Add or publish rows in the <code>tcn_products</code> table and they
                appear here automatically.
              </div>
            )}

            <div className="cta">
              <Link className="btn o" to="/store">Open the full store</Link>
            </div>
          </div>
        </section>

        <section id="process">
          <div className="wrap">
            <div className="rv">
              <div className="eyebrow">How we work</div>
              <h2>From idea to <span className="hl">impact</span>.</h2>
            </div>
            <div className="steps rv">
              <div className="step">
                <h4>Innovate</h4>
                <p>We listen, understand your problem and design the smartest path forward.</p>
              </div>
              <div className="step">
                <h4>Build</h4>
                <p>Clean, secure, scalable engineering delivered fast and tested well.</p>
              </div>
              <div className="step">
                <h4>Transform</h4>
                <p>We launch, support and grow your solution so it keeps paying off.</p>
              </div>
              <div className="step">
                <h4>Grow Together</h4>
                <p>Join our community, collaborate with experts and grow in tech.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="team">
          <div className="wrap">
            <div className="rv">
              <div className="eyebrow">The team</div>
              <h2>Meet the <span className="hl">founders</span>.</h2>
              <p className="sub">Two software engineers with one mission: a smarter tomorrow.</p>
            </div>
            <div className="team">
              <div className="card rv" onPointerMove={onCardMove}>
                <div className="av" data-i="T" />
                <h3>Tucci</h3>
                <span className="role">Founder</span>
                <p style={{ marginTop: 12 }}>Visionary behind TCN, driving the mission to build tech for people, business and community.</p>
              </div>
              <div className="card rv" onPointerMove={onCardMove}>
                <div className="av" data-i="R" />
                <h3>Raymond</h3>
                <span className="role">Co-Founder</span>
                <p style={{ marginTop: 12 }}>Software engineer shaping TCN’s products, design and engineering excellence.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="wrap">
            <div className="rv">
              <div className="eyebrow">Contact us today</div>
              <h2>Have a tech problem? <span className="hl">We’ve got the solution!</span></h2>
            </div>
            <div className="contact">
              <div className="panel rv">
                <a className="row" href="https://wa.me/256753818025" target="_blank" rel="noopener noreferrer">
                  <span className="ico">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm5 13.6c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1-2.8-1-4.6-3.8-4.8-4-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.6 1 1.4 1.8 2.4 2.3.3.2.5.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.2.1.8-.1 1.4z" />
                    </svg>
                  </span>
                  0753818025
                </a>
                <a className="row" href="https://wa.me/256778371779" target="_blank" rel="noopener noreferrer">
                  <span className="ico">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2z" />
                    </svg>
                  </span>
                  0778371779
                </a>
                <p className="sub" style={{ marginTop: 20 }}>
                  Join our WhatsApp channel to collaborate with experts, innovate together and grow in tech. Be part of TCN.
                </p>
                <a
                  className="btn p"
                  href="https://wa.me/256753818025?text=Hello%20TCN%2C%20I%20would%20like%20to%20join%20the%20community"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message us on WhatsApp
                </a>
              </div>

              <div className="panel rv">
                <label htmlFor="tcn-name">Your name</label>
                <input
                  id="tcn-name"
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <label htmlFor="tcn-need">I need</label>
                <select
                  id="tcn-need"
                  value={form.need}
                  onChange={(e) => setForm({ ...form, need: e.target.value })}
                >
                  <option>Website Designing</option>
                  <option>Cyber Security</option>
                  <option>Business Software</option>
                  <option>Software for Daily Solutions</option>
                  <option>Something else</option>
                </select>
                <label htmlFor="tcn-message">Tell us about it</label>
                <textarea
                  id="tcn-message"
                  placeholder="Describe your project or problem..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
                <button className="btn p" style={{ marginTop: 18, width: '100%', justifyContent: 'center' }} type="button" onClick={sendWhatsApp}>
                  Send via WhatsApp →
                </button>
              </div>
            </div>

            <div className="cbar rv">
              <h3>Tech Today. A Smarter Tomorrow.</h3>
              <button className="btn" type="button" onClick={() => document.getElementById('tcn-name')?.focus()}>
                Let’s Build Together
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">© {new Date().getFullYear()} TCN – Tucci Cyber Nation · Innovate • Build • Transform</div>
      </footer>
    </div>
  );
}
