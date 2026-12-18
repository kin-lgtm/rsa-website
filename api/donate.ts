import nodemailer from 'nodemailer';

// Vercel rejects request bodies over 4.5 MB, so keep the slip below that.
const MAX_SLIP_BYTES = 4 * 1024 * 1024;
const SLIP_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

const reply = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return reply(400, 'Invalid form data.');

  const text = (key: string) => String(form.get(key) ?? '').trim().slice(0, 2000);
  const name = text('name');
  const email = text('email');
  const phone = text('phone');
  const amount = text('amount');
  const reference = text('reference');
  const slip = form.get('slip');

  if (!name || !phone || !amount || !reference || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return reply(400, 'Please fill in all required fields.');
  }
  if (!(slip instanceof File) || !SLIP_TYPES.includes(slip.type) || slip.size > MAX_SLIP_BYTES) {
    return reply(400, 'Please attach a JPG, PNG or PDF receipt of up to 4 MB.');
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return reply(500, 'Email is not set up yet.');

  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }).sendMail({
      from: { name: 'RSA Website', address: user },
      to: user,
      replyTo: email,
      subject: `Donation acknowledgement request: ${reference}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Contact number: ${phone}`,
        `Amount: ${amount}`,
        `Payment reference: ${reference}`,
        `Remarks: ${text('remarks')}`,
      ].join('\n'),
      attachments: [{ filename: slip.name, content: Buffer.from(await slip.arrayBuffer()), contentType: slip.type }],
    });
  } catch (error) {
    console.error('Donation email failed', error);
    return reply(502, 'The email could not be sent.');
  }
  return reply(200);
}
