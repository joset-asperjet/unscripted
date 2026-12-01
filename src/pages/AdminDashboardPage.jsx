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

const ADMIN_COPY = {
  es: {
    badge: 'PANEL ADMINISTRATIVO',
    title: 'Guestlist — Global Underground 2026',
    connectedAs: 'Conectado como',
    viewPublicForm: 'Ver formulario público',
    logout: 'Cerrar sesión',
    totalRegistered: 'Total registrados',
    registeredToday: 'Registrados hoy',
    showingInTable: 'Mostrando en tabla',
    searchPlaceholder: 'Buscar por nombre, documento o celular...',
    refresh: 'Actualizar',
    exportCsv: 'Exportar CSV',
    colName: 'Nombre completo',
    colEmail: 'Correo',
    colPhone: 'Teléfono celular',
    colDoc: 'Documento',
    colList: 'Lista VIP',
    colDate: 'Fecha registro',
    colQr: 'Pase QR',
    yes: 'Sí',
    no: 'No',
    loading: 'Cargando registros...',
    empty: 'No hay invitados registrados todavía.',
    viewQr: 'Ver QR',
    viewQrTitle: 'Ver imagen del pase con QR',
    deleteTitle: 'Eliminar registro',
    confirmDelete: (name) => `¿Eliminar el registro de ${name}?`,
    deleteError: 'Error al eliminar: ',
    loadError: 'No se pudieron cargar los registros.',
    close: 'Cerrar',
    docShort: 'Doc',
    phoneShort: 'Tel',
    downloadQr: 'Abrir / Descargar imagen QR',
    csvHeaders: [
      'Nombre Completo',
      'Correo',
      'Telefono',
      'Documento',
      'Lista Unscripted',
      'Codigo QR',
      'URL Imagen',
      'Fecha',
    ],
    locale: 'es-CO',
  },
  en: {
    badge: 'ADMIN PANEL',
    title: 'Guestlist — Global Underground 2026',
    connectedAs: 'Signed in as',
    viewPublicForm: 'View public form',
    logout: 'Sign out',
    totalRegistered: 'Total registered',
    registeredToday: 'Registered today',
    showingInTable: 'Showing in table',
    searchPlaceholder: 'Search by name, ID document or phone...',
    refresh: 'Refresh',
    exportCsv: 'Export CSV',
    colName: 'Full name',
    colEmail: 'Email',
    colPhone: 'Phone number',
    colDoc: 'ID Document',
    colList: 'VIP List',
    colDate: 'Registered at',
    colQr: 'QR Pass',
    yes: 'Yes',
    no: 'No',
    loading: 'Loading registrations...',
    empty: 'No guests registered yet.',
    viewQr: 'View QR',
    viewQrTitle: 'View QR pass image',
    deleteTitle: 'Delete record',
    confirmDelete: (name) => `Delete registration for ${name}?`,
    deleteError: 'Error deleting record: ',
    loadError: 'Could not load registrations.',
    close: 'Close',
    docShort: 'ID',
    phoneShort: 'Phone',
    downloadQr: 'Open / Download QR image',
    csvHeaders: [
      'Full Name',
      'Email',
      'Phone',
      'ID Document',
      'Unscripted List',
      'QR Code',
      'Image URL',
      'Date',
    ],
    locale: 'en-US',
  },
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [lang, setLang] = useState('es');
  const t = ADMIN_COPY[lang];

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
      setError(err.message || t.loadError);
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
    if (!window.confirm(t.confirmDelete(guest.full_name))) return;
    try {
      const { error: delError } = await supabase.from('guests').delete().eq('id', guest.id);
      if (delError) throw delError;
      setGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch (err) {
      alert(`${t.deleteError}${err.message}`);
    }
  };

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.full_name?.toLowerCase().includes(q) ||
        g.email?.toLowerCase().includes(q) ||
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
    const rows = filteredGuests.map((g) => [
      `"${(g.full_name || '').replace(/"/g, '""')}"`,
      `"${(g.email || '').replace(/"/g, '""')}"`,
      `"${(g.phone || '').replace(/"/g, '""')}"`,
      `"${(g.document_number || '').replace(/"/g, '""')}"`,
      `"${g.join_list ? t.yes : t.no}"`,
      `"${(g.qr_code_value || '').replace(/"/g, '""')}"`,
      `"${(g.pass_image_url || '').replace(/"/g, '""')}"`,
      `"${new Date(g.created_at).toLocaleString(t.locale)}"`,
    ]);
    const csvContent = [t.csvHeaders.join(','), ...rows.map((r) => r.join(','))].join('\n');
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
    <div className="page-wrapper" style={{ justifyContent: 'flex-start', paddingTop: 28 }}>
      <div className="admin-container">
        {/* Top bar */}
        <div className="admin-topbar">
          <div>
            <div className="brand-pill" style={{ marginBottom: 6 }}>
              <Users size={13} />
              {t.badge}
            </div>
            <h1 className="brand-title" style={{ fontSize: '1.85rem' }}>
              {t.title}
            </h1>
            <p className="brand-subtitle" style={{ marginTop: 2 }}>
              {t.connectedAs} {session?.user?.email}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="lang-switch" style={{ marginBottom: 0 }} role="group" aria-label="Language selector">
              <button
                type="button"
                onClick={() => setLang('es')}
                className={`lang-btn ${lang === 'es' ? 'active' : ''}`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              >
                EN
              </button>
            </div>
            <Link to="/" className="btn btn-secondary btn-sm">
              {t.viewPublicForm}
            </Link>
            <button onClick={handleLogout} className="btn btn-danger btn-sm">
              <LogOut size={15} />
              {t.logout}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">{t.totalRegistered}</div>
            <div className="stat-value" style={{ color: '#38bdf8' }}>
              {guests.length}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{t.registeredToday}</div>
            <div className="stat-value" style={{ color: '#ff4b8b' }}>
              {todayCount}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{t.showingInTable}</div>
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
                placeholder={t.searchPlaceholder}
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
                {t.refresh}
              </button>
              <button
                onClick={handleExportCSV}
                className="btn btn-primary btn-sm"
                disabled={filteredGuests.length === 0}
              >
                <FileSpreadsheet size={15} />
                {t.exportCsv}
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
                  <th>{t.colName}</th>
                  <th>{t.colEmail}</th>
                  <th>{t.colPhone}</th>
                  <th>{t.colDoc}</th>
                  <th>{t.colList}</th>
                  <th>{t.colDate}</th>
                  <th style={{ textAlign: 'right' }}>{t.colQr}</th>
                </tr>
              </thead>
              <tbody>
                {loading && guests.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                      {t.loading}
                    </td>
                  </tr>
                ) : filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest) => (
                    <tr key={guest.id}>
                      <td style={{ fontWeight: 600 }}>{guest.full_name}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                        {guest.email || '—'}
                      </td>
                      <td>{guest.phone}</td>
                      <td>
                        <code style={{ color: '#7dd3fc', fontSize: '0.88rem' }}>
                          {guest.document_number}
                        </code>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: 999,
                            background: guest.join_list
                              ? 'rgba(16, 185, 129, 0.16)'
                              : 'rgba(148, 163, 184, 0.12)',
                            color: guest.join_list ? '#34d399' : '#94a3b8',
                          }}
                        >
                          {guest.join_list ? t.yes : t.no}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                        {new Date(guest.created_at).toLocaleString(t.locale, {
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
                            title={t.viewQrTitle}
                          >
                            <QrCode size={15} />
                            {t.viewQr}
                          </button>
                          <button
                            onClick={() => handleDelete(guest)}
                            className="btn btn-danger btn-sm"
                            title={t.deleteTitle}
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
                  {t.docShort}: {selectedGuest.document_number} • {t.phoneShort}: {selectedGuest.phone}
                </p>
              </div>
              <button
                onClick={() => setSelectedGuest(null)}
                className="btn btn-secondary btn-sm"
                aria-label={t.close}
              >
                <X size={16} />
              </button>
            </div>

            <div className="pass-preview-wrap" style={{ marginBottom: 14 }}>
              <img
                src={selectedGuest.pass_image_url}
                alt={`QR Pass — ${selectedGuest.full_name}`}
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
              {t.downloadQr}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
