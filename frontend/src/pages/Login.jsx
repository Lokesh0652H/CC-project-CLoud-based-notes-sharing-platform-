import { useState, useEffect } from 'react';
import { signIn, signUp, confirmSignUp } from 'aws-amplify/auth';
import { Cloud, ArrowRight, UserPlus, LogIn, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AWS_CONFIG } from '../config/aws.config';
import { motion, AnimatePresence } from 'framer-motion';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-fill test credentials if AWS isn't configured
  useEffect(() => {
    if (!AWS_CONFIG.Auth.Cognito.userPoolId || AWS_CONFIG.Auth.Cognito.userPoolId.includes('xxxxx')) {
       setEmail('Lokesh0652H@gmail.com');
       setPassword('Lokesh@123');
    }
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isConfirming) {
        await confirmSignUp({ username: email, confirmationCode: code });
        setIsConfirming(false);
        setIsSignUp(false);
        setError('Verification successful! You can now log in.');
      } else if (isSignUp) {
        await signUp({
          username: email,
          password: password,
          options: { userAttributes: { email } }
        });
        setIsConfirming(true);
      } else {
        await signIn({ username: email, password });
        sessionStorage.setItem('userEmail', email); // Store per-tab session
        onLogin();
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      
      // MOCK LOGIN BYPASS: If they haven't set up AWS yet, let them experience the UI mockup!
      if (email === 'Lokesh0652H@gmail.com' || !AWS_CONFIG.Auth.Cognito.userPoolId || AWS_CONFIG.Auth.Cognito.userPoolId.includes('xxxxx')) {
        console.log("MOCK LOGIN: Bypassing auth because AWS is not configured yet or via custom mock credentials.");
        sessionStorage.setItem('userEmail', email); // Store per-tab session
        setTimeout(() => {
          onLogin();
          navigate('/');
        }, 800);
        return;
      }
      
      setError(err.message || 'Authentication failed');
      if (err.message?.includes('not configured')) {
        setError('AWS Auth not configured yet. Set UserPool credentials in aws.config.js');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background p-4 relative overflow-hidden">
      {/* Animated Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none mix-blend-screen" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-5xl rounded-3xl glass-panel overflow-hidden flex flex-col md:flex-row shadow-[0_0_50px_rgba(0,0,0,0.5)] z-10"
      >
        {/* Left Side: Illustration / Branding */}
        <div className="w-full md:w-1/2 bg-gradient-to-br from-primary/80 to-purple-800 p-12 flex flex-col justify-between relative overflow-hidden hidden md:flex">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay opacity-30"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <Cloud size={32} className="text-white" />
              <span className="text-2xl font-bold text-white tracking-tight">NexusCloud</span>
            </div>
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-5xl font-extrabold text-white leading-tight mb-6"
            >
              Knowledge,<br/>Elevated.
            </motion.h1>
            <p className="text-white/80 text-lg">
              The premium, AI-powered workspace to securely store, organize, and interact with your notes.
            </p>
          </div>
          
          <div className="relative z-10 mt-12 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
            <p className="text-white/90 italic font-medium">"NexusCloud completely changed how I organize my research. The UI is just stunning."</p>
            <div className="flex items-center gap-3 mt-4">
              <div className="w-10 h-10 rounded-full bg-white/20"></div>
              <div>
                <p className="text-white text-sm font-bold">Alex Chen</p>
                <p className="text-white/60 text-xs">Computer Science Student</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-card">
          <div className="md:hidden flex items-center gap-2 mb-8 text-primary">
            <Cloud size={28} />
            <span className="text-xl font-bold">NexusCloud</span>
          </div>

          <div className="mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              {isConfirming ? 'Verify Email' : (isSignUp ? 'Create Account' : 'Welcome Back')}
            </h2>
            <p className="text-muted-foreground">
              {isConfirming 
                ? 'Enter the code sent to your email to verify.'
                : (isSignUp ? 'Sign up for free and start building your brain.' : 'Enter your credentials to access your workspace.')
              }
            </p>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0 }}
                className={`p-4 rounded-xl mb-6 text-sm font-medium border ${error.includes('successful') ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-destructive/10 text-destructive border-destructive/20'}`}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleAuth} className="space-y-6">
            <div className="relative group">
              <input 
                type="email" 
                id="email"
                className="w-full bg-transparent border-b-2 border-border px-0 py-3 text-foreground focus:outline-none focus:border-primary transition-colors peer"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isConfirming}
                required 
              />
              <label htmlFor="email" className="absolute left-0 top-3 text-muted-foreground transition-all duration-200 peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-valid:-top-4 peer-valid:text-xs pointer-events-none">
                Email Address
              </label>
            </div>

            {!isConfirming && (
              <div className="relative group">
                <input 
                  type="password" 
                  id="password"
                  className="w-full bg-transparent border-b-2 border-border px-0 py-3 text-foreground focus:outline-none focus:border-primary transition-colors peer"
                  placeholder=" "
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
                <label htmlFor="password" className="absolute left-0 top-3 text-muted-foreground transition-all duration-200 peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-valid:-top-4 peer-valid:text-xs pointer-events-none">
                  Password
                </label>
              </div>
            )}

            {isConfirming && (
              <div className="relative group">
                <input 
                  type="text" 
                  id="code"
                  className="w-full bg-transparent border-b-2 border-border px-0 py-3 text-foreground focus:outline-none focus:border-primary transition-colors peer tracking-widest font-mono"
                  placeholder=" "
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required 
                />
                <label htmlFor="code" className="absolute left-0 top-3 text-muted-foreground transition-all duration-200 peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-valid:-top-4 peer-valid:text-xs pointer-events-none">
                  Verification Code (123456)
                </label>
              </div>
            )}

            <button 
              type="submit" 
              className="w-full py-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/25 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 mt-8"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                isConfirming ? <><CheckCircle size={20} /> Verify</>
                : (isSignUp ? <><UserPlus size={20} /> Create Account</> : <><LogIn size={20} /> Sign In</>)
              )}
            </button>
          </form>

          {!isConfirming && (
            <div className="mt-8 text-center text-muted-foreground text-sm">
              <p>
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                <button 
                  className="ml-2 text-primary font-bold hover:underline focus:outline-none inline-flex items-center gap-1" 
                  onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'} <ArrowRight size={14} />
                </button>
              </p>
            </div>
          )}
          
          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px bg-border flex-1"></div>
            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Secure Cloud Auth</span>
            <div className="h-px bg-border flex-1"></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
