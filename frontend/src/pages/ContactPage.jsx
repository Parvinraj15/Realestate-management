import React, { useState } from 'react';
import api, { BACKEND_BASE_URL } from '../api/axiosInstance';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [pdfLoading, setPdfLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [pdfResult, setPdfResult] = useState(null);
  const [mailModal, setMailModal] = useState(null);
  const [error, setError] = useState('');

  const validateForm = () => {
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setError('Please fill in Full Name, Email Address, Subject, and Message first.');
      return false;
    }
    return true;
  };

  const handleGeneratePdf = async () => {
    setError('');
    if (!validateForm()) return;
    setPdfLoading(true);
    try {
      const { data } = await api.post('/contact/pdf', form);
      setPdfResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate PDF receipt.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateForm()) return;
    setEmailLoading(true);
    try {
      const { data } = await api.post('/contact/send-email', form);
      setPdfResult(data);
      setMailModal(data);
      if (data.emailSent) {
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send email.');
    } finally {
      setEmailLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-lg-5">
          <span className="text-uppercase small fw-bold text-gold">Get in Touch</span>
          <h1 className="fw-bold text-navy mt-1 mb-3">Contact CrestView Realty</h1>
          <p className="text-secondary mb-4">
            Generate your formatted PDF receipt instantly or send your details directly to{' '}
            <strong>parvinbavin145@gmail.com</strong> under the title{' '}
            <strong>Crest View Reality Vilas</strong>.
          </p>

          <div className="bg-navy p-4 rounded-3 shadow-sm d-grid gap-3">
            <div className="d-flex gap-3 align-items-start">
              <i className="bi bi-geo-alt-fill text-gold fs-4" aria-hidden="true" />
              <div>
                <h2 className="h6 fw-bold text-white mb-1">Office Address</h2>
                <p className="small mb-0 opacity-75">
                  Plot 42, Rajiv Gandhi Salai (OMR), Sholinganallur, Chennai, Tamil Nadu 600119
                </p>
              </div>
            </div>
            <div className="d-flex gap-3 align-items-start">
              <i className="bi bi-telephone-fill text-gold fs-4" aria-hidden="true" />
              <div>
                <h2 className="h6 fw-bold text-white mb-1">Phone</h2>
                <p className="small mb-0 opacity-75">+91 9025084941 (Mon–Sat, 9 AM – 7 PM)</p>
              </div>
            </div>
            <div className="d-flex gap-3 align-items-start">
              <i className="bi bi-envelope-fill text-gold fs-4" aria-hidden="true" />
              <div>
                <h2 className="h6 fw-bold text-white mb-1">Email</h2>
                <p className="small mb-0 opacity-75">parvinbavin145@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="bg-white p-4 p-md-5 rounded-3 border shadow-sm">
            <h2 className="h4 fw-bold text-navy mb-3">Send Us Your Details</h2>

            {error && (
              <div className="alert alert-danger" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            {pdfResult && (
              <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2" role="status">
                <span className="small fw-semibold">
                  <i className="bi bi-file-earmark-pdf-fill text-danger me-2" aria-hidden="true" />
                  PDF Receipt Ready: <code>{pdfResult.pdfFilename}</code>
                </span>
                <a
                  href={`${BACKEND_BASE_URL}${pdfResult.pdfDownloadUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-navy btn-sm"
                >
                  <i className="bi bi-download me-1" aria-hidden="true" />
                  Download PDF Receipt
                </a>
              </div>
            )}

            <form onSubmit={handleSendEmail}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="contact-name" className="form-label">Full Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className="form-control"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="contact-email" className="form-label">Email Address</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className="form-control"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="contact-phone" className="form-label">Phone Number</label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    className="form-control"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="contact-subject" className="form-label">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    className="form-control"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label htmlFor="contact-message" className="form-label">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="5"
                    className="form-control"
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                {/* Separate PDF Receipt Button & Send Email Button */}
                <div className="col-12 d-flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    className="btn btn-outline-navy px-4"
                    onClick={handleGeneratePdf}
                    disabled={pdfLoading || emailLoading}
                  >
                    <i className="bi bi-file-earmark-pdf-fill text-danger me-2" aria-hidden="true" />
                    {pdfLoading ? 'Generating PDF...' : 'PDF Receipt'}
                  </button>

                  <button
                    type="submit"
                    className="btn btn-gold px-4"
                    disabled={emailLoading || pdfLoading}
                  >
                    <i className="bi bi-send-fill me-2" aria-hidden="true" />
                    {emailLoading ? 'Sending Mail...' : 'Send Email'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Mail Status Popup Modal */}
      {mailModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mail-popup-title"
          style={{ backgroundColor: 'rgba(6, 20, 46, 0.72)' }}
          onClick={() => setMailModal(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg overflow-hidden">
              <div className={`modal-header text-white ${mailModal.emailSent ? 'bg-success' : 'bg-navy'}`}>
                <h2 id="mail-popup-title" className="modal-title h5 fw-bold">
                  <i
                    className={`bi ${mailModal.emailSent ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill text-gold'} me-2`}
                    aria-hidden="true"
                  />
                  {mailModal.emailSent ? 'Mail Sent Successfully!' : 'PDF Receipt Saved (SMTP Password Required)'}
                </h2>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close popup"
                  onClick={() => setMailModal(null)}
                />
              </div>

              <div className="modal-body p-4 text-center">
                {mailModal.emailSent ? (
                  <>
                    <div className="display-4 text-success mb-2">
                      <i className="bi bi-envelope-check-fill" aria-hidden="true" />
                    </div>
                    <h3 className="h5 fw-bold text-navy">Mail Sent Successfully</h3>
                    <p className="small text-secondary mb-3">
                      Your message and PDF receipt have been delivered to{' '}
                      <strong>parvinbavin145@gmail.com</strong> with title{' '}
                      <strong>Crest View Reality Vilas</strong>.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="display-4 text-warning mb-2">
                      <i className="bi bi-envelope-exclamation-fill" aria-hidden="true" />
                    </div>
                    <h3 className="h5 fw-bold text-navy">SMTP App Password Needed</h3>
                    <p className="small text-secondary mb-3">{mailModal.message}</p>
                  </>
                )}

                <div className="d-flex flex-wrap justify-content-center gap-2">
                  {mailModal.pdfDownloadUrl && (
                    <a
                      href={`${BACKEND_BASE_URL}${mailModal.pdfDownloadUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-navy btn-sm"
                    >
                      <i className="bi bi-download me-1" aria-hidden="true" />
                      Download PDF Receipt
                    </a>
                  )}
                  {!mailModal.emailSent && (
                    <a
                      href={`mailto:parvinbavin145@gmail.com?subject=${encodeURIComponent('Crest View Reality Vilas')}&body=${encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nMessage: ${form.message}\n\nPDF Receipt: ${window.location.origin}${mailModal.pdfDownloadUrl || ''}`)}`}
                      className="btn btn-gold btn-sm"
                    >
                      <i className="bi bi-envelope-fill me-1" aria-hidden="true" />
                      Send via Email App
                    </a>
                  )}
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-outline-navy btn-sm" onClick={() => setMailModal(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactPage;
