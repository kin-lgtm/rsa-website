import nodemailer from 'nodemailer';

const reply = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return reply(400, 'Invalid form data.');

  const text = (key: string) => String(form.get(key) ?? '').trim().slice(0, 5000);
  // Hidden field that people never see. If it is filled in, a bot sent the form.
  if (text('website')) return reply(200);

  const name = text('name');
  const email = text('email');
  const subject = text('subject');
  const message = text('message');

  if (!name || !subject || !message || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return reply(400, 'Please fill in all required fields.');
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return reply(500, 'Email is not set up yet.');

  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }).sendMail({
      from: { name: 'RSA Website', address: user },
      to: user,
      replyTo: email,
      subject: `Website enquiry: ${subject}`,
      text: [`Name: ${name}`, `Email: ${email}`, `Phone: ${text('phone')}`, '', message].join('\n'),
    });
  } catch (error) {
    console.error('Contact email failed', error);
    return reply(502, 'The email could not be sent.');
  }
  return reply(200);
}
