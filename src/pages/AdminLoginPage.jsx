import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        navigate('/admin', { replace: true });
      }
    });
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      setError('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para iniciar sesión.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        throw new Error('Credenciales incorrectas. Verifica tu correo y contraseña.');
      }

      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ justifyContent: 'center' }}>
      <div className="guest-container" style={{ maxWidth: 420 }}>
        <header className="brand-header">
          <div className="brand-pill">
            <ShieldCheck size={13} />
            PANEL ADMINISTRATIVO
          </div>
          <h1 className="brand-title">UNSCRIPTED ADMIN</h1>
          <p className="brand-subtitle">Inicia sesión para gestionar el guestlist</p>
        </header>

        <div className="card">
          {!isSupabaseConfigured && (
            <div className="alert alert-warning">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Falta configurar las credenciales de Supabase en <code>.env</code>. Crea un usuario
                administrador en Supabase Auth para ingresar.
              </span>
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Correo electrónico
              </label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" />
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="admin@unscripted.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 22 }}>
              <label className="form-label" htmlFor="password">
                Contraseña
              </label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" />
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" />
                  Verificando...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Ingresar al Panel
                </>
              )}
            </button>
          </form>
        </div>

        <div className="footer-link">
          <Link to="/">← Volver al formulario de Guestlist</Link>
        </div>
      </div>
    </div>
  );
}
