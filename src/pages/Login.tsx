import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { KeyRound, Phone, ArrowRight, Eye, EyeOff, ChevronDown } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import logo from '@/assets/logo-transparent.png';
import darkLogo from '@/assets/logo-transparent-dark.png';
import { toast } from 'sonner';

const Login = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showAccessContact, setShowAccessContact] = useState(false);
  const [isAccessContactHovered, setIsAccessContactHovered] = useState(false);
  const [isAccessContactDismissed, setIsAccessContactDismissed] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const isAccessContactVisible = showAccessContact || (isAccessContactHovered && !isAccessContactDismissed);
  const loginUrl = new URL('/login', window.location.origin).toString();

  const toggleAccessContact = () => {
    if (isAccessContactVisible) {
      setShowAccessContact(false);
      setIsAccessContactDismissed(isAccessContactHovered);
      return;
    }
    setShowAccessContact(true);
    setIsAccessContactDismissed(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error('Please enter your Access ID');
      return;
    }
    setLoading(true);
    const { error } = await login(code.trim());
    if (error) {
      toast.error(error);
    } else {
      toast.success('Login successful!');
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="login-page min-h-[100dvh] w-full overflow-y-auto overflow-x-hidden relative flex items-center justify-center px-3 sm:px-6 py-6 md:py-10" style={{ background: 'linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--primary) / 0.25) 50%, hsl(var(--accent) / 0.2) 100%)' }}>
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

      <div className="login-content w-full max-w-6xl xl:max-w-7xl relative z-10 flex flex-col justify-center min-h-[calc(100dvh-3rem)] md:min-h-[calc(100dvh-5rem)]">
        <div className="login-card backdrop-blur-2xl bg-white/90 dark:bg-white/5 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 dark:border-white/20 overflow-hidden ring-1 ring-slate-200/70 dark:ring-white/10 hover:ring-slate-300/80 dark:hover:ring-white/20 transition-all duration-300">
          <div className="login-grid grid md:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="login-left relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-6 sm:p-8 md:p-8 lg:p-12 text-white hidden md:flex">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.30),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.28),_transparent_40%)]"></div>
              <div className="absolute -top-10 right-10 h-32 w-32 rounded-full bg-cyan-400/15 blur-3xl"></div>
              <div className="absolute bottom-8 left-8 h-24 w-24 rounded-full bg-blue-500/20 blur-2xl"></div>
              <div className="login-left-content relative z-10 flex h-full w-full flex-col items-center text-center">
                <div className="login-left-intro flex w-full max-w-xl flex-1 flex-col justify-center pb-8">
                  <h2 className="mt-2 text-2xl sm:text-3xl md:mt-0 md:text-2xl lg:mt-1 lg:text-4xl font-bold leading-[1.15] tracking-tight text-white">
                    <span className="block text-4xl font-black text-amber-700 md:text-5xl lg:text-6xl font-serif italic tracking-tight">Welcome</span>
                    <span className="mt-1 block bg-gradient-to-r from-cyan-100 via-sky-100 to-white bg-clip-text text-transparent">MNR Group IP & Contact App</span>
                  </h2>
                  <p className="mb-4 mt-4 max-w-xl text-sm lg:text-base text-slate-200/90 leading-7">
                    A smarter way to reach the right people, with instant access to contacts, extensions, and communication tools.
                  </p>
                </div>

                <div className="login-phone-qr mt-4 flex w-full flex-col items-center gap-3 md:mt-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-cyan-100">
                    <Phone className="h-4 w-4" />
                    <h3>Open this app on your phone</h3>
                  </div>
                  <div className="rounded-3xl bg-white p-3 shadow-2xl shadow-cyan-950/30 ring-1 ring-white/70">
                    <QRCodeSVG
                      value={loginUrl}
                      size={176}
                      level="H"
                      bgColor="#ffffff"
                      fgColor="#07111f"
                      imageSettings={{ src: logo, width: 52, height: 26, excavate: true }}
                      title="Scan to open the MNR Group IP & Contact App"
                    />
                  </div>
                  <p className="max-w-xs text-center text-xs leading-relaxed text-slate-200/90">
                    Scan this QR code with your phone camera to open the login page.
                  </p>
                </div>
              </div>
            </div>

            <div className="login-right flex flex-col justify-center bg-white/80 dark:bg-white/5 p-6 sm:p-8 md:justify-between md:p-8 lg:p-12">
              <div className="login-header flex flex-col items-center justify-center text-center mb-6 md:mb-8">
                <div className="login-logo-wrap flex-shrink-0 mb-4">
                  <img
                    src={logo}
                    alt="MNR Group"
                    className="login-logo w-28 h-auto object-contain dark:hidden sm:w-32 md:w-36"
                  />
                  <img
                    src={darkLogo}
                    alt=""
                    aria-hidden="true"
                    className="login-logo hidden w-28 h-auto object-contain dark:block sm:w-32 md:w-36"
                  />
                </div>

                <div className="w-full">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 dark:bg-gradient-to-r dark:from-white dark:via-cyan-100 dark:to-blue-200 dark:bg-clip-text dark:text-transparent leading-tight mb-1">
                    IP & Contact App
                  </h1>
                  <p className="text-xs sm:text-sm md:text-xl text-slate-700 dark:text-slate-300 uppercase tracking-wider font-medium mb-3 md:mb-4">MNR Group</p>

                </div>
              </div>

              <div className="login-divider h-px bg-gradient-to-r from-transparent via-slate-300/70 dark:via-white/20 to-transparent mb-6 md:mb-8"></div>

              <form onSubmit={handleSubmit} className="login-form flex flex-col items-center space-y-4 md:space-y-5">
                <div className="group relative w-full rounded-xl transition-transform duration-300 focus-within:scale-[1.01]">
                  <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 opacity-0 blur-md transition-opacity duration-300 group-focus-within:opacity-60"></div>
                  <div className="absolute inset-0 rounded-xl border border-transparent bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100"></div>
                  <div className="relative">
                    <KeyRound className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-600 dark:text-cyan-300 z-10 transition-all duration-300 group-focus-within:scale-110 group-focus-within:text-blue-600 dark:group-focus-within:text-cyan-200" />
                    <Input
                      value={code}
                      onChange={e => setCode(e.target.value)}
                      placeholder="Enter your Access ID"
                      type={showCode ? 'text' : 'password'}
                      className="login-input h-12 sm:h-13 md:h-14 pl-12 md:pl-14 pr-12 rounded-xl text-center text-base md:text-lg tracking-widest font-bold bg-white/90 dark:bg-slate-950/40 backdrop-blur-md border border-slate-300/80 dark:border-white/20 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 placeholder:font-normal placeholder:tracking-normal focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 transition-all duration-300 group-focus-within:border-transparent"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode(prev => !prev)}
                      className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                      aria-label={showCode ? 'Hide Access ID' : 'Show Access ID'}
                    >
                      {showCode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  variant="ghost"
                  className="login-submit w-fit min-w-36 self-center h-12 sm:h-13 md:h-14 rounded-xl border border-slate-400/60 text-sm md:text-base font-bold text-slate-900 shadow-xl transition-colors hover:bg-transparent dark:border-white/40 dark:text-white disabled:opacity-80 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin text-lg">⟳</span> Signing in...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Sign In
                      <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                    </span>
                  )}
                </Button>
              </form>

              <div className="login-divider h-px bg-gradient-to-r from-transparent via-slate-300/70 dark:via-white/20 to-transparent my-6 md:my-8"></div>

              <div
                className="login-contact relative mx-auto w-full max-w-[300px] rounded-2xl border border-cyan-300/70 bg-gradient-to-br from-white/90 via-cyan-50/80 to-blue-100/80 p-4 shadow-lg shadow-cyan-950/5 backdrop-blur-md dark:border-cyan-400/30 dark:from-slate-900/70 dark:via-cyan-950/40 dark:to-blue-950/40 dark:shadow-black/10 md:p-5"
                onMouseEnter={() => {
                  setIsAccessContactHovered(true);
                  setIsAccessContactDismissed(false);
                }}
                onMouseLeave={() => {
                  setIsAccessContactHovered(false);
                  setIsAccessContactDismissed(false);
                }}
              >
                <button
                  type="button"
                  onClick={toggleAccessContact}
                  aria-expanded={isAccessContactVisible}
                  aria-controls="login-access-contact-details"
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 transition-colors hover:bg-cyan-100/70 hover:text-cyan-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-cyan-200 md:text-sm"
                >
                  <span>Need an Access ID?</span>
                  <ChevronDown className={`h-4 w-4 flex-shrink-0 transition-transform duration-300 ${isAccessContactVisible ? 'rotate-180' : ''}`} />
                </button>
                {isAccessContactVisible && (
                  <div
                    id="login-access-contact-details"
                    className="absolute bottom-full left-0 right-0 z-20 mb-2 flex flex-col items-center gap-3 rounded-2xl border border-cyan-300/70 bg-gradient-to-br from-white/95 via-cyan-50/95 to-blue-100/95 p-4 shadow-xl shadow-cyan-950/10 backdrop-blur-md dark:border-cyan-400/30 dark:from-slate-900/95 dark:via-cyan-950/95 dark:to-blue-950/95 dark:shadow-black/20 sm:flex-row sm:gap-4"
                  >
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <p className="login-contact-name whitespace-nowrap text-xs font-bold leading-tight text-slate-900 dark:text-white md:text-sm">Nabab Sharif</p>
                    </div>
                    <a
                      href="tel:01838047391"
                      className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-cyan-300/30 bg-gradient-to-r from-cyan-500 to-blue-500 px-3 py-2 text-xs font-semibold text-white shadow-lg transition-all hover:from-cyan-400 hover:to-blue-400 hover:shadow-cyan-500/30 hover:scale-105 active:scale-95 md:px-4 md:py-2.5 md:text-sm"
                    >
                      <Phone className="h-4 w-4" />
                      <span className="hidden sm:inline">Call</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="login-footer mt-6 md:mt-8 text-center text-xs md:text-sm text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
          © 2026 MNR Group · All rights reserved
        </p>
      </div>
    </div>
  );
};

export default Login;
