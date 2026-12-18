import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { CircleCheck, Landmark, Send, Upload, X } from 'lucide-react';
import { usePageMotion } from '../hooks/usePageMotion';

const RSA_EMAIL = 'roadsafetyacademy.lk@gmail.com';

const bankDetails = [
  { key: 'Account Holder', value: 'Road Safety Academy' },
  { key: 'Bank Name', value: 'Hatton National Bank PLC' },
  { key: 'Bank Code', value: '7083' },
  { key: 'Branch', value: 'Kilinochchi South' },
  { key: 'Branch Code', value: '146' },
  { key: 'Bank Address', value: 'Kanagapuram Road, Kilinochchi, Sri Lanka' },
  { key: 'Current Account No.', value: '146010012630' },
  { key: 'SWIFT Code', value: 'HBLILKLX' },
  { key: 'Transfer Currency', value: 'LKR (Sri Lankan Rupees)' },
];

export default function Donate() {
  const rootRef = usePageMotion<HTMLDivElement>();
  const successDialogRef = useRef<HTMLDialogElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    amount: '',
    reference: '',
    remarks: '',
  });
  const [slip, setSlip] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (success) successDialogRef.current?.showModal();
  }, [success]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    const tooBig = !!file && file.size > 4 * 1024 * 1024;
    e.target.setCustomValidity(tooBig ? 'Please choose a file of up to 4 MB.' : '');
    if (tooBig) e.target.reportValidity();
    setSlip(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setStatus('');
    setSuccess(false);
    try {
      const response = await fetch('/api/donate', { method: 'POST', body: new FormData(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      form.reset();
      setFormData({ name: '', email: '', phone: '', amount: '', reference: '', remarks: '' });
      setSlip(null);
      setSuccess(true);
    } catch {
      setStatus(`Sorry, this could not be sent. Please email your details and receipt to ${RSA_EMAIL}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div ref={rootRef}>
      <section className="page-hero">
        <p className="eyebrow">Donate</p>
        <h1 className="heading-xl reveal-16" data-reveal data-delay="0">
          Help us save lives on Sri Lankan roads.
        </h1>
        <p className="lead reveal-16" data-reveal data-delay="90">
          Your contribution powers road safety education, driver training, victim counseling, and community empowerment.
        </p>
      </section>

      <section className="section section--tight">
        <div className="form-grid">
          <div className="reveal-32" data-reveal data-delay="0">
            <p className="eyebrow">Bank Details</p>
            <h2 className="heading-sm">Direct bank transfer</h2>
            <div className="card" style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                <div className="icon-badge">
                  <Landmark />
                </div>
                <p className="card-title" style={{ marginTop: 0 }}>
                  Road Safety Academy
                </p>
              </div>
              <ul className="info-list">
                {bankDetails.map((row) => (
                  <li key={row.key}>
                    <span className="info-key">{row.key}</span>
                    <span className="info-value">{row.value}</span>
                  </li>
                ))}
              </ul>
              <p className="caption-muted">
                Before you transfer, check the beneficiary name, currency and transfer charges.
                Keep your payment confirmation. Contributions are voluntary, and every donation
                is formally acknowledged with a written receipt.
              </p>
              <figure style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <img
                  src="/donate-qr.png"
                  alt="QR code linking to this donation page"
                  width={220}
                  style={{ maxWidth: '100%', height: 'auto', margin: '0 auto' }}
                />
                <figcaption className="caption-muted">Scan to open or share this donation page.</figcaption>
              </figure>
            </div>
          </div>

          <div className="reveal-32" data-reveal data-delay="120">
            <p className="eyebrow">Donation Details</p>
            <h2 className="heading-sm">Request an acknowledgement</h2>
            <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
              <div className="field">
                <label htmlFor="name">Your Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="John Doe"
                />
              </div>
              <div className="field">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="john@example.com"
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Contact Number *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+94 77 123 4567"
                />
              </div>
              <div className="field">
                <label htmlFor="amount">Donation Amount *</label>
                <input
                  type="text"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                  placeholder="LKR 5,000"
                />
              </div>
              <div className="field">
                <label htmlFor="reference">Payment Reference *</label>
                <input
                  type="text"
                  id="reference"
                  name="reference"
                  value={formData.reference}
                  onChange={handleChange}
                  required
                  placeholder="Reference used for your transfer"
                />
              </div>
              <div className="field">
                <label htmlFor="remarks">Remarks</label>
                <textarea
                  id="remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Any message or dedication for your donation..."
                ></textarea>
              </div>
              <div className="field">
                <label htmlFor="slip">Upload Payment Receipt *</label>
                <label htmlFor="slip" className="upload-field">
                  <Upload />
                  <span>{slip?.name ?? 'Choose a file (JPG, PNG or PDF, up to 4 MB)'}</span>
                </label>
                <input
                  type="file"
                  id="slip"
                  name="slip"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  required
                  className="field-file"
                />
              </div>
              <button type="submit" className="btn btn-block" disabled={sending}>
                <Send />
                {sending ? 'Sending...' : 'Submit'}
              </button>
              <p className="caption-muted" role="status">{status}</p>
            </form>
          </div>
        </div>
      </section>
      <dialog
        ref={successDialogRef}
        className="donation-success"
        aria-labelledby="donation-success-title"
        onClose={() => setSuccess(false)}
      >
        <button
          type="button"
          className="donation-success__close"
          aria-label="Close thank-you message"
          onClick={() => successDialogRef.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
        <CircleCheck className="donation-success__icon" aria-hidden="true" />
        <p className="eyebrow">Donation received</p>
        <h2 id="donation-success-title" className="heading-sm">Thank you for your generosity</h2>
        <p className="donation-success__message">
          Your donation details and receipt have been sent to our team. Your support helps make
          Sri Lankan roads safer for everyone.
        </p>
        <button
          type="button"
          className="btn donation-success__done"
          onClick={() => successDialogRef.current?.close()}
        >
          Done
        </button>
      </dialog>
    </div>
  );
}
