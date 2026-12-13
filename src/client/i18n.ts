import type { ErrorCode, EventType } from '../shared/contact';

export type Lang = 'fi' | 'en';

export interface Dict {
  labels: Record<
    'name' | 'email' | 'phone' | 'eventType' | 'eventDate' | 'location' | 'audience' | 'message',
    string
  >;
  optional: string;
  selectPlaceholder: string;
  messagePlaceholder: string;
  eventTypes: Record<EventType, string>;
  consent: string;
  privacy: string;
  submit: string;
  submitting: string;
  successTitle: (name: string) => string;
  successBody: string;
  sendAnother: string;
  errors: Record<ErrorCode, string>;
  formErrors: Record<'validation' | 'rate_limit' | 'server' | 'network', string>;
}

const fi: Dict = {
  labels: {
    name: 'Nimi',
    email: 'Sähköposti',
    phone: 'Puhelin',
    eventType: 'Tilaisuuden tyyppi',
    eventDate: 'Päivämäärä',
    location: 'Paikkakunta',
    audience: 'Yleisömäärä',
    message: 'Kerro tilaisuudesta',
  },
  optional: '(ei pakollinen)',
  selectPlaceholder: 'Valitse',
  messagePlaceholder:
    'Mikä tilaisuus on kyseessä, minkä pituista ohjelmaa haette ja millaiset tilat ovat käytössä?',
  eventTypes: {
    corporate: 'Yritystapahtuma',
    private: 'Yksityistilaisuus',
    festival: 'Festivaali tai kaupunkitapahtuma',
    school: 'Koulu tai päiväkoti',
    other: 'Jokin muu',
  },
  consent: 'Hyväksyn, että yhteystietojani käytetään tarjouksen laatimiseen ja vastaamiseen.',
  privacy: 'Tietosuojaseloste',
  submit: 'Lähetä kysely',
  submitting: 'Lähetetään…',
  successTitle: (name) => `Kiitos, ${name}!`,
  successBody: 'Kysely on perillä. Vastaamme sähköpostitse mahdollisimman pian.',
  sendAnother: 'Lähetä uusi kysely',
  errors: {
    required: 'Täytä tämä kenttä.',
    email: 'Tarkista sähköpostiosoite.',
    tooLong: 'Teksti on liian pitkä.',
    tooShort: 'Kirjoita vähintään 10 merkkiä.',
    phone: 'Käytä vain numeroita, välilyöntejä ja merkkejä + ( ) -.',
    date: 'Valitse päivämäärä kalenterista.',
    number: 'Kirjoita yleisömäärä numeroina.',
    consent: 'Hyväksy yhteystietojen käyttö, jotta voimme vastata.',
  },
  formErrors: {
    validation: 'Joissakin kentissä on virhe. Tarkista merkityt kentät.',
    rate_limit: 'Liian monta lähetystä. Yritä uudelleen tunnin kuluttua.',
    server: 'Lähetys ei onnistunut. Yritä uudelleen hetken kuluttua.',
    network: 'Yhteys palvelimeen ei toimi. Tarkista verkkoyhteys ja yritä uudelleen.',
  },
};

const en: Dict = {
  labels: {
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    eventType: 'Type of event',
    eventDate: 'Date',
    location: 'City or venue',
    audience: 'Audience size',
    message: 'Tell us about the event',
  },
  optional: '(optional)',
  selectPlaceholder: 'Choose',
  messagePlaceholder:
    'What is the occasion, how long a show are you looking for, and what space is available?',
  eventTypes: {
    corporate: 'Corporate event',
    private: 'Private party',
    festival: 'Festival or city event',
    school: 'School or daycare',
    other: 'Something else',
  },
  consent: 'I agree that my contact details are used to prepare an offer and reply to me.',
  privacy: 'Privacy policy',
  submit: 'Send inquiry',
  submitting: 'Sending…',
  successTitle: (name) => `Thank you, ${name}!`,
  successBody: 'Your inquiry has arrived. We will reply by email as soon as we can.',
  sendAnother: 'Send another inquiry',
  errors: {
    required: 'Fill in this field.',
    email: 'Check the email address.',
    tooLong: 'This text is too long.',
    tooShort: 'Write at least 10 characters.',
    phone: 'Use only digits, spaces and the characters + ( ) -.',
    date: 'Pick a date from the calendar.',
    number: 'Enter the audience size as a number.',
    consent: 'Agree to the use of your contact details so we can reply.',
  },
  formErrors: {
    validation: 'Some fields have errors. Check the marked fields.',
    rate_limit: 'Too many submissions. Try again in an hour.',
    server: 'Sending failed. Try again in a moment.',
    network: 'Cannot reach the server. Check your connection and try again.',
  },
};

export const dictionaries: Record<Lang, Dict> = { fi, en };