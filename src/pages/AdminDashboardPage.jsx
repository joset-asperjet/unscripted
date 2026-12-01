import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  LogOut,
  QrCode,
  Download,
  Trash2,
  X,
  FileSpreadsheet,
  Loader2,
  AlertTriangle,
  Users,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedGuest, setSelectedGuest] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setCheckingAuth(false);
      navigate('/admin/login', { replace: true });
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!data?.session) {
        navigate('/admin/login', { replace: true });
      } else {
        setSession(data.session);
      }
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!newSession) {
        navigate('/admin/login', { replace: true });
      } else {
        setSession(newSession);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchGuests = async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: fetchError } = await supabase
        .from('guests')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setGuests(data || []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los registros.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchGuests();
    }
  }, [session]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate('/admin/login', { replace: true });
  };

  const handleDelete = async (guest) => {
    if (!window.confirm(`¿Eliminar el registro de ${guest.full_name}?`)) return;
    try {
      const { error: delError } = await supabase.from('guests').delete().eq('id', guest.id);
      if (delError) throw delError;
      setGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch (err) {
      alert(`Error al eliminar: ${err.message}`);
    }
  };

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.full_name?.toLowerCase().includes(q) ||
        g.document_number?.toLowerCase().includes(q) ||
        g.phone?.toLowerCase().includes(q) ||
        g.qr_code_value?.toLowerCase().includes(q)
    );
  }, [guests, search]);

  const todayCount = useMemo(() => {
    const todayStr = new Date().toDateString();
    return guests.filter((g) => new Date(g.created_at).toDateString() === todayStr).length;
  }, [guests]);

  const handleExportCSV = () => {
    const headers = ['Nombre Completo', 'Telefono', 'Documento', 'Codigo QR', 'URL Imagen', 'Fecha'];
    const rows = filteredGuests.map((g) => [
      `"${(g.full_name || '').replace(/"/g, '""')}"`,
      `"${(g.phone || '').replace(/"/g, '""')}"`,
      `"${(g.document_number || '').replace(/"/g, '""')}"`,
      `"${(g.qr_code_value || '').replace(/"/g, '""')}"`,
      `"${(g.pass_image_url || '').replace(/"/g, '""')}"`,
      `"${new Date(g.created_at).toLocaleString('es-CO')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `guestlist-unscripted-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (checkingAuth) {
    return (
      <div className="page-wrapper" style={{ justifyContent: 'center' }}>
        <Loader2 size={32} className="spin" color="#00b4ff" />
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="admin-container">
        {/* Top bar */}
        <div className="admin-topbar">
          <div>
            <div className="brand-pill" style={{ marginBottom: 6 }}>
              <Users size={13} />
              PANEL ADMINISTRATIVO
            </div>
            <h1 className="brand-title" style={{ fontSize: '1.85rem' }}>
              Guestlist — Global Underground 2026
            </h1>
            <p className="brand-subtitle" style={{ marginTop: 2 }}>
              Conectado como {session?.user?.email}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-secondary btn-sm">
              Ver formulario público
            </Link>
            <button onClick={handleLogout} className="btn btn-danger btn-sm">
              <LogOut size={15} />
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total registrados</div>
            <div className="stat-value" style={{ color: '#38bdf8' }}>
              {guests.length}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Registrados hoy</div>
            <div className="stat-value" style={{ color: '#ff4b8b' }}>
              {todayCount}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Mostrando en tabla</div>
            <div className="stat-value">{filteredGuests.length}</div>
          </div>
        </div>

        {/* Main Card */}
        <div className="card">
          <div className="toolbar">
            <div className="search-box input-wrap">
              <Search size={17} className="input-icon" />
              <input
                type="text"
                className="input"
                placeholder="Buscar por nombre, documento o celular..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={fetchGuests}
                className="btn btn-secondary btn-sm"
                disabled={loading}
              >
                <RefreshCw size={15} className={loading ? 'spin' : ''} />
                Actualizar
              </button>
              <button
                onClick={handleExportCSV}
                className="btn btn-primary btn-sm"
                disabled={filteredGuests.length === 0}
              >
                <FileSpreadsheet size={15} />
                Exportar CSV
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nombre completo</th>
                  <th>Teléfono celular</th>
                  <th>Documento</th>
                  <th>Fecha registro</th>
                  <th style={{ textAlign: 'right' }}>Pase QR</th>
                </tr>
              </thead>
              <tbody>
                {loading && guests.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                      Cargando registros...
                    </td>
                  </tr>
                ) : filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                      No hay invitados registrados todavía.
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest) => (
                    <tr key={guest.id}>
                      <td style={{ fontWeight: 600 }}>{guest.full_name}</td>
                      <td>{guest.phone}</td>
                      <td>
                        <code style={{ color: '#7dd3fc', fontSize: '0.88rem' }}>
                          {guest.document_number}
                        </code>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                        {new Date(guest.created_at).toLocaleString('es-CO', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 8 }}>
                          <button
                            onClick={() => setSelectedGuest(guest)}
                            className="btn btn-secondary btn-sm"
                            disabled={!guest.pass_image_url}
                            title="Ver imagen del pase con QR"
                          >
                            <QrCode size={15} />
                            Ver QR
                          </button>
                          <button
                            onClick={() => handleDelete(guest)}
                            className="btn btn-danger btn-sm"
                            title="Eliminar registro"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal to view & download the guest's generated QR Pass image */}
      {selectedGuest && (
        <div className="modal-backdrop" onClick={() => setSelectedGuest(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.1rem' }}>{selectedGuest.full_name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Doc: {selectedGuest.document_number} • Tel: {selectedGuest.phone}
                </p>
              </div>
              <button
                onClick={() => setSelectedGuest(null)}
                className="btn btn-secondary btn-sm"
                aria-label="Cerrar"
              >
                <X size={16} />
              </button>
            </div>

            <div className="pass-preview-wrap" style={{ marginBottom: 14 }}>
              <img
                src={selectedGuest.pass_image_url}
                alt={`Pase QR de ${selectedGuest.full_name}`}
              />
            </div>

            <a
              href={selectedGuest.pass_image_url}
              target="_blank"
              rel="noopener noreferrer"
              download={`guestlist-${selectedGuest.document_number}.png`}
              className="btn btn-primary btn-full"
            >
              <Download size={17} />
              Abrir / Descargar imagen QR
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
