import { useState } from 'react';
import { Heading } from './Bits.jsx';
import { Tri } from './Gate.jsx';
import { EMAIL, LINKEDIN } from '../lib/data.js';
import { play } from '../lib/audio.js';

export default function Contact() {
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const send = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState('sending'); setError(''); play('charge');
    try {
      const res = await fetch('https://formspree.io/f/xyyebkjn', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error();
      form.reset(); setState('sent'); play('success');
    } catch {
      setState('idle'); setError(`The message was not sent. Try again, or email ${EMAIL}.`); play('error');
    }
  };
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <div className="contact-left">
        <Heading id="contact-h">CONTACT</Heading>
        <p className="lede">Hiring for SAP, operations or consulting? Need software or automation built? Write to me.</p>
        <p className="links"><a href={`mailto:${EMAIL}`} onClick={() => play('select')}>{EMAIL}</a><a href={LINKEDIN} target="_blank" rel="noopener noreferrer" onClick={() => play('select')}>linkedin.com/in/ismaeelibrahim</a></p>
      </div>
      <div className="contact-right">
        <p className="contact-word" aria-hidden="true">ISMAEEL IBRAHIM</p>
        <form onSubmit={send} onKeyDown={(e) => { if (e.key.length === 1 || e.key === 'Backspace') play('type'); }}>
          <label><span className="tag">Your email</span><input type="email" name="email" required maxLength={200} autoComplete="email" /></label>
          <label><span className="tag">Subject</span><input name="subject" required maxLength={150} /></label>
          <label><span className="tag">Message</span><textarea name="message" rows="5" required maxLength={5000} /></label>
          <input className="trap" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="bar solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send message'}<Tri /></button>
          <p className="form-note" role="status">{state === 'sent' ? 'Message received. I will reply by email.' : error}</p>
        </form>
      </div>
    </section>
  );
}
