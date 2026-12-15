import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Phone, Send } from 'lucide-react';
import { Facebook, Github, Linkedin } from '../components/BrandIcons';
import { personalInfo } from '../data/personal';

export default function Contact() {
  const { contact } = personalInfo;
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [draftRequested, setDraftRequested] = useState(false);
  const [error, setError] = useState('');

  const contactLinks = [
    { label: 'Phone', value: contact.phoneFormatted || contact.phone, href: `tel:${contact.phone}`, icon: Phone },
    { label: 'GitHub', value: '@CHHORNGL', href: contact.github, icon: Github, external: true },
    { label: 'LinkedIn', value: personalInfo.fullName, href: contact.linkedin, icon: Linkedin, external: true },
    { label: 'Facebook', value: personalInfo.fullName, href: contact.facebook, icon: Facebook, external: true }
  ];

  const handleChange = (event) => {
    setFormData((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setDraftRequested(false);
    if (error) setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    const subject = encodeURIComponent(formData.subject.trim() || 'Software Inquiry - CHHORNG');
    const body = encodeURIComponent(
      `Hi CHHORNG,\n\n${formData.message.trim()}\n\nBest regards,\n${formData.name.trim()}\n${formData.email.trim()}`
    );

    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    setDraftRequested(true);
  };

  return (
    <section id="contact" className="border-t border-white/[0.06] bg-[#090A0C] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-10 max-w-2xl sm:mb-12"
        >
          <p className="text-sm font-medium text-zinc-400">Contact</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Let’s start a conversation.
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-400">
            {contact.description}
          </p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            aria-label="Contact links"
            className="rounded-[1.75rem] border border-white/[0.08] bg-[#101216] p-5 sm:p-7 lg:col-span-2"
          >
            <p className="text-sm font-medium text-zinc-400">Best way to reach me</p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-2 inline-flex max-w-full items-start gap-2 break-all text-lg font-semibold tracking-tight text-white transition hover:text-sky-200 sm:text-xl"
            >
              {contact.email}
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
            </a>

            <div className="mt-7 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {contactLinks.map(({ label, value, href, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="group flex min-h-14 items-center gap-3 py-3 text-sm transition hover:text-white"
                >
                  <Icon className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:text-zinc-200" aria-hidden="true" />
                  <span className="w-20 shrink-0 text-zinc-500">{label}</span>
                  <span className="min-w-0 truncate text-zinc-300 group-hover:text-white">{value}</span>
                  {external && <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-zinc-600" aria-hidden="true" />}
                </a>
              ))}
            </div>

            <p className="mt-5 text-sm leading-6 text-zinc-500">
              Based in {personalInfo.locationDetails}.
            </p>
          </motion.aside>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="rounded-[1.75rem] border border-white/[0.08] bg-[#101216] p-5 sm:p-7 lg:col-span-3"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white">Prepare an email draft</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-500">
                Your message is placed in your email app. This site does not send or store it.
              </p>
            </div>

            {draftRequested && (
              <div role="status" aria-live="polite" className="mb-5 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] p-4 text-sm leading-6 text-zinc-200">
                Your device was asked to open a draft to {contact.email}. If no email app opened, use the direct email link.
              </div>
            )}

            {error && (
              <div role="alert" className="mb-5 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-4 text-sm text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-medium text-zinc-300">Your name <span className="text-zinc-500">*</span></label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 text-base text-white placeholder:text-zinc-600 transition focus:border-white/25 sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-300">Your email <span className="text-zinc-500">*</span></label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 text-base text-white placeholder:text-zinc-600 transition focus:border-white/25 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="mb-2 block text-sm font-medium text-zinc-300">Subject</label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Internship or project inquiry"
                  className="min-h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 text-base text-white placeholder:text-zinc-600 transition focus:border-white/25 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-medium text-zinc-300">Message <span className="text-zinc-500">*</span></label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-base leading-6 text-white placeholder:text-zinc-600 transition focus:border-white/25 sm:text-sm"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Prepare email draft
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
