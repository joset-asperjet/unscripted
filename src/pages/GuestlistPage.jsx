import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  CreditCard,
  Instagram,
  Share2,
  CheckCircle2,
  Download,
  QrCode,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { generateGuestPass } from '../utils/passGenerator';

const INSTAGRAM_URL = 'https://www.instagram.com/unscripted.exp/';

const COPY = {
  es: {
    eventLabel: 'Evento',
    dateLabel: 'Fecha',
    dateValue: '04 Dic 2026',
    venueLabel: 'Lugar',
    openFormCta: 'Llenar formulario de Guestlist',
    step1: '1. Datos',
    step2: '2. Pasos',
    step3: '3. Tu QR',
    fullNameLabel: 'Nombre completo',
    fullNamePlaceholder: 'Ej. Camilo Restrepo',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'Ej. camilo@correo.com',
    phoneLabel: 'Teléfono celular',
    phonePlaceholder: 'Ej. 300 123 4567',
    docLabel: 'Número de documento',
    docPlaceholder: 'Ej. 1020304050',
    joinListText:
      'Únete a la lista de Unscripted. Recibe códigos de descuento anticipados, prioridad en guestlist y descuentos para miembros en próximos eventos.',
    joinListSub: 'Puedes salirte cuando quieras.',
    continueToSteps: 'Continuar a los requisitos',
    backToFlyer: 'Ver flyer',
    stepsIntro: 'Antes de generar tu pase con código QR, completa estos 2 pasos rápidos:',
    step1Badge: 'Paso 1 de 2',
    step1Title: 'Sigue a Unscripted en Instagram',
    step1DescPrefix: 'Abre nuestro perfil ',
    step1DescSuffix: ' y dale a Seguir.',
    step1BtnDone: 'Perfil visitado (@unscripted.exp)',
    step1BtnIdle: 'Ir a seguir a @unscripted.exp',
    step2Badge: 'Paso 2 de 2',
    step2Title: 'Comparte el flyer y etiqueta a @unscripted.exp',
    step2DescPrefix: 'Sube el flyer a tus historias de Instagram etiquetando a ',
    step2DescSuffix: '. Puedes descargarlo abajo, mantener presionada la imagen o tomar un pantallazo.',
    step2BtnDone: 'Flyer listo para compartir',
    step2BtnIdle: 'Compartir / Descargar Flyer',
    generatingPass: 'Generando tu pase QR...',
    generatePassCta: 'Generar mi Guestlist QR',
    passReadyTitle: '¡Tu pase está listo!',
    passReadyDesc: 'Preséntalo en la entrada junto con tu documento de identidad.',
    passCapNotice: 'Importante: Guestlist válido únicamente hasta las 10:30 PM.',
    savePassHint:
      'Toma un pantallazo de tu pase o mantén presionada la imagen y selecciona «Guardar en Fotos / Imágenes» para guardarlo en tu celular.',
    errorFillFields: 'Por favor completa todos los campos para continuar.',
    errorCompleteSteps: 'Completa los 2 pasos previos para desbloquear tu Guestlist QR.',
    errorUpload: 'Error al subir la imagen del pase: ',
    errorInsert: 'Error al guardar el registro: ',
    errorGeneric: 'Ocurrió un error al generar tu pase. Intenta de nuevo.',
    previewWarning:
      'Modo vista previa: configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu archivo .env para guardar los registros y las imágenes en Supabase.',
    shareText: 'Nos vemos el 04 de Diciembre en Salón Amador @unscripted.exp',
  },
  en: {
    eventLabel: 'Event',
    dateLabel: 'Date',
    dateValue: 'Dec 04, 2026',
    venueLabel: 'Venue',
    openFormCta: 'Fill out Guestlist form',
    step1: '1. Details',
    step2: '2. Steps',
    step3: '3. Your QR',
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'e.g. Alex Morgan',
    emailLabel: 'Email address',
    emailPlaceholder: 'e.g. alex@email.com',
    phoneLabel: 'Phone number',
    phonePlaceholder: 'e.g. +57 300 123 4567',
    docLabel: 'ID / Passport number',
    docPlaceholder: 'e.g. 1020304050',
    joinListText:
      'Join the Unscripted list. Get early access discount codes, guestlist priority and member discounts for future events.',
    joinListSub: 'Unsubscribe anytime.',
    continueToSteps: 'Continue to requirements',
    backToFlyer: 'View flyer',
    stepsIntro: 'Before generating your QR pass, please complete these 2 quick steps:',
    step1Badge: 'Step 1 of 2',
    step1Title: 'Follow Unscripted on Instagram',
    step1DescPrefix: 'Open our profile ',
    step1DescSuffix: ' and tap Follow.',
    step1BtnDone: 'Profile visited (@unscripted.exp)',
    step1BtnIdle: 'Follow @unscripted.exp',
    step2Badge: 'Step 2 of 2',
    step2Title: 'Share the flyer & tag @unscripted.exp',
    step2DescPrefix: 'Post the flyer on your Instagram Stories and tag ',
    step2DescSuffix: '. You can download it below, press & hold the image, or take a screenshot.',
    step2BtnDone: 'Flyer ready to share',
    step2BtnIdle: 'Share / Download Flyer',
    generatingPass: 'Generating your QR pass...',
    generatePassCta: 'Generate my Guestlist QR',
    passReadyTitle: 'Your pass is ready!',
    passReadyDesc: 'Show it at the door along with your ID.',
    passCapNotice: 'Important: Guestlist valid until 10:30 PM only.',
    savePassHint:
      'Take a screenshot of your pass, or press and hold the image and select “Save to Photos / Images” to keep it on your phone.',
    errorFillFields: 'Please fill in all fields to continue.',
    errorCompleteSteps: 'Complete both steps above to unlock your Guestlist QR.',
    errorUpload: 'Error uploading pass image: ',
    errorInsert: 'Error saving registration: ',
    errorGeneric: 'Something went wrong while generating your pass. Please try again.',
    previewWarning:
      'Preview mode: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to save registrations and images to Supabase.',
    shareText: 'See you on December 4th at Salón Amador @unscripted.exp',
  },
};

export default function GuestlistPage() {
  const [lang, setLang] = useState('es');
  const t = COPY[lang];

  const [step, setStep] = useState(0); // 0: Flyer hero, 1: Datos, 2: Requisitos, 3: Pase QR
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    documentNumber: '',
    joinList: false,
  });

  const [followedIg, setFollowedIg] = useState(false);
  const [sharedFlyer, setSharedFlyer] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [generatedPass, setGeneratedPass] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  const handleNextToRequirements = (e) => {
    e.preventDefault();
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.documentNumber.trim()
    ) {
      setError(t.errorFillFields);
      return;
    }
    setError('');
    setStep(2);
  };

  const handleFollowInstagram = () => {
    window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
    setFollowedIg(true);
  };

  const handleShareFlyer = async () => {
    try {
      const response = await fetch('/global-underground.png');
      const blob = await response.blob();
      const file = new File([blob], 'global-underground-unscripted.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Global Underground Colombia 2026 — UNSCRIPTED',
          text: t.shareText,
          files: [file],
        });
        setSharedFlyer(true);
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    const link = document.createElement('a');
    link.href = '/global-underground.png';
    link.download = 'global-underground-unscripted.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSharedFlyer(true);
  };

  const handleGeneratePass = async () => {
    if (!followedIg || !sharedFlyer) {
      setError(t.errorCompleteSteps);
      return;
    }

    setLoading(true);
    setError('');
    setWarning('');

    try {
      const uniqueId = crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      const cleanDoc = formData.documentNumber.trim();
      const cleanName = formData.fullName.trim();
      const cleanEmail = formData.email.trim();
      const cleanPhone = formData.phone.trim();
      const qrValue = `UNSCRIPTED-GU2026|${uniqueId.slice(0, 8).toUpperCase()}|${cleanDoc}`;

      const { dataUrl, blob } = await generateGuestPass({
        fullName: cleanName,
        documentNumber: cleanDoc,
        qrValue,
        lang,
      });

      if (isSupabaseConfigured && supabase) {
        const filePath = `passes/${uniqueId}.png`;

        const { error: uploadError } = await supabase.storage
          .from('guest-passes')
          .upload(filePath, blob, {
            contentType: 'image/png',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`${t.errorUpload}${uploadError.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from('guest-passes')
          .getPublicUrl(filePath);

        const { error: insertError } = await supabase.from('guests').insert({
          id: uniqueId,
          full_name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          document_number: cleanDoc,
          join_list: formData.joinList,
          qr_code_value: qrValue,
          pass_image_url: publicUrlData.publicUrl,
        });

        if (insertError) {
          throw new Error(`${t.errorInsert}${insertError.message}`);
        }
      } else {
        setWarning(t.previewWarning);
      }

      setGeneratedPass({
        dataUrl,
        qrValue,
        fullName: cleanName,
        documentNumber: cleanDoc,
      });
      setStep(3);
    } catch (err) {
      console.error(err);
      setError(err.message || t.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPass = () => {
    if (!generatedPass) return;
    const link = document.createElement('a');
    link.href = generatedPass.dataUrl;
    const safeName = generatedPass.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `guestlist-unscripted-${safeName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-wrapper">
      <div className="guest-container">
        <header className="brand-header">
          {/* Language Switcher */}
          <div className="lang-switch" role="group" aria-label="Language selector">
            <button
              type="button"
              onClick={() => setLang('es')}
              className={`lang-btn ${lang === 'es' ? 'active' : ''}`}
            >
              Español
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            >
              English
            </button>
          </div>

          <img
            src="/logo-unscripted.png"
            alt="UNSCRIPTED Presents"
            className="brand-logo"
          />
          <h1 className="brand-title">
            Guestlist <span className="brand-title-sub">(Private Link)</span>
          </h1>
          <div className="event-meta-grid">
            <div className="event-meta-cell full">
              <div className="event-meta-label">{t.eventLabel}</div>
              <div
                className="event-meta-value"
                style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, color: '#cbd5e1' }}
              >
                Global Underground Presents:
                <br />
                <strong
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 700,
                    color: '#ffffff',
                    fontSize: '1.02rem',
                  }}
                >
                  Danny Howells &amp; Dave Seaman
                </strong>
              </div>
            </div>
            <div className="event-meta-cell">
              <div className="event-meta-label">{t.dateLabel}</div>
              <div className="event-meta-value">{t.dateValue}</div>
            </div>
            <div className="event-meta-cell">
              <div className="event-meta-label">{t.venueLabel}</div>
              <div className="event-meta-value">Salón Amador</div>
            </div>
          </div>
        </header>

        <div className="card">
          {/* STEP 0: Full Flyer + CTA button to open form */}
          {step === 0 && (
            <div>
              <div className="flyer-hero">
                <img
                  src="/global-underground.png"
                  alt="Global Underground Colombia 2026 Flyer"
                />
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn btn-primary btn-full"
              >
                {t.openFormCta}
                <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Progress Stepper (shown from step 1 onwards) */}
          {step >= 1 && (
            <div className="stepper">
              <div className={`step-pill ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}>
                <span>{t.step1}</span>
              </div>
              <div className={`step-pill ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
                <span>{t.step2}</span>
              </div>
              <div className={`step-pill ${step === 3 ? 'active' : ''}`}>
                <span>{t.step3}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          {warning && (
            <div className="alert alert-warning">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{warning}</span>
            </div>
          )}

          {/* STEP 1: Personal Data */}
          {step === 1 && (
            <form onSubmit={handleNextToRequirements}>
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">
                  {t.fullNameLabel}
                </label>
                <div className="input-wrap">
                  <User size={17} className="input-icon" />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    className="input"
                    placeholder={t.fullNamePlaceholder}
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  {t.emailLabel}
                </label>
                <div className="input-wrap">
                  <Mail size={17} className="input-icon" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="input"
                    placeholder={t.emailPlaceholder}
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone">
                  {t.phoneLabel}
                </label>
                <div className="input-wrap">
                  <Phone size={17} className="input-icon" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    className="input"
                    placeholder={t.phonePlaceholder}
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="documentNumber">
                  {t.docLabel}
                </label>
                <div className="input-wrap">
                  <CreditCard size={17} className="input-icon" />
                  <input
                    id="documentNumber"
                    name="documentNumber"
                    type="text"
                    className="input"
                    placeholder={t.docPlaceholder}
                    value={formData.documentNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <label className={`checkbox-card ${formData.joinList ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  name="joinList"
                  checked={formData.joinList}
                  onChange={handleChange}
                />
                <span className="checkbox-text">
                  {t.joinListText}
                  <span className="checkbox-sub">{t.joinListSub}</span>
                </span>
              </label>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="btn btn-secondary"
                  title={t.backToFlyer}
                >
                  <ArrowLeft size={18} />
                </button>
                <button type="submit" className="btn btn-primary btn-full">
                  {t.continueToSteps}
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: 2 Requirements before generating QR */}
          {step === 2 && (
            <div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                {t.stepsIntro}
              </p>

              <div className="task-list">
                {/* Requirement 1: Follow Instagram */}
                <div className={`task-card ${followedIg ? 'completed' : ''}`}>
                  <div className="task-header">
                    <div>
                      <div className="task-badge">{t.step1Badge}</div>
                      <div className="task-title">{t.step1Title}</div>
                      <div className="task-desc">
                        {t.step1DescPrefix}
                        <strong>@unscripted.exp</strong>
                        {t.step1DescSuffix}
                      </div>
                    </div>
                    {followedIg && <CheckCircle2 size={22} color="#34d399" style={{ flexShrink: 0 }} />}
                  </div>
                  <button
                    type="button"
                    onClick={handleFollowInstagram}
                    className={`btn btn-full ${followedIg ? 'btn-success' : 'btn-secondary'}`}
                  >
                    <Instagram size={18} />
                    {followedIg ? t.step1BtnDone : t.step1BtnIdle}
                  </button>
                </div>

                {/* Requirement 2: Share Flyer & Tag @unscripted.exp */}
                <div className={`task-card ${sharedFlyer ? 'completed' : ''}`}>
                  <div className="task-header">
                    <div>
                      <div className="task-badge">{t.step2Badge}</div>
                      <div className="task-title">{t.step2Title}</div>
                      <div className="task-desc">
                        {t.step2DescPrefix}
                        <strong>@unscripted.exp</strong>
                        {t.step2DescSuffix}
                      </div>
                    </div>
                    {sharedFlyer && <CheckCircle2 size={22} color="#34d399" style={{ flexShrink: 0 }} />}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      marginBottom: 12,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.1)',
                      background: '#0a1020',
                    }}
                  >
                    <img
                      src="/global-underground.png"
                      alt="Global Underground Flyer"
                      style={{ maxHeight: 150, width: 'auto', display: 'block' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleShareFlyer}
                    className={`btn btn-full ${sharedFlyer ? 'btn-success' : 'btn-secondary'}`}
                  >
                    <Share2 size={18} />
                    {sharedFlyer ? t.step2BtnDone : t.step2BtnIdle}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleGeneratePass}
                  disabled={!followedIg || !sharedFlyer || loading}
                  className="btn btn-primary btn-full"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="spin" />
                      {t.generatingPass}
                    </>
                  ) : (
                    <>
                      <QrCode size={18} />
                      {t.generatePassCta}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Generated Pass Image */}
          {step === 3 && generatedPass && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>{t.passReadyTitle}</h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {t.passReadyDesc}
                </p>
              </div>

              <div className="pass-preview-wrap">
                <img src={generatedPass.dataUrl} alt="Guestlist QR Pass" />
              </div>

              <div className="alert alert-warning" style={{ marginBottom: 10, fontWeight: 600 }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{t.passCapNotice}</span>
              </div>

              <div className="alert alert-info" style={{ marginBottom: 0 }}>
                <Download size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{t.savePassHint}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
