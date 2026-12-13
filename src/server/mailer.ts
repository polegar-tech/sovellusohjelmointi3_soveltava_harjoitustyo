import nodemailer, { type Transporter } from 'nodemailer';
import type { ContactInput } from '../shared/contact';

const EVENT_LABELS: Record<ContactInput['eventType'], string> = {
  corporate: 'Yritystapahtuma',
  private: 'Yksityistilaisuus',
  festival: 'Festivaali / kaupunkitapahtuma',
  school: 'Koulu / päiväkoti',
  other: 'Muu',
};

let transporter: Transporter | undefined;
function getTransporter(): Transporter {
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return transporter;
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const oneLine = (s: string) => s.replace(/[\r\n"<>]+/g, ' ').trim();

export async function sendContactMail(d: ContactInput): Promise<void> {
  const type = EVENT_LABELS[d.eventType];
  const rows: [string, string][] = [
    ['Nimi', d.name],
    ['Sähköposti', d.email],
    ['Puhelin', d.phone || '–'],
    ['Tilaisuus', type],
    ['Päivämäärä', d.eventDate || '–'],
    ['Paikkakunta', d.location],
    ['Yleisömäärä', d.audience || '–'],
  ];

  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nViesti:\n${d.message}`;
  const html =
    `<table cellpadding="6" style="font-family:sans-serif;border-collapse:collapse">` +
    rows.map(([k, v]) => `<tr><th align="left">${k}</th><td>${escapeHtml(v)}</td></tr>`).join('') +
    `</table><h3>Viesti</h3><p style="white-space:pre-wrap">${escapeHtml(d.message)}</p>`;

  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to: process.env.CONTACT_TO,
    replyTo: { name: oneLine(d.name), address: d.email },
    subject: `Keikkakysely: ${type} – ${oneLine(d.name)}`,
    text,
    html,
  });
}