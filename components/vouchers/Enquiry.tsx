import React, { createContext, useContext } from 'react';
import { type Catalogue, type Currency, type Service, type Voucher, whatsappUrl } from '../../data/vouchers';

// Every enquiry on the voucher pages goes straight to WhatsApp: no form, nothing stored on this website.
// The visitor's number arrives with the message, so the team replies in WhatsApp without checking the admin.
// Clicks on wa.me links are counted as leads by the tracking in index.html.
const Ctx = createContext<{ whatsapp: string; currency: Currency }>({ whatsapp: '', currency: 'INR' });

export const EnquiryProvider: React.FC<{ catalogue: Catalogue; currency: Currency; children: React.ReactNode }> = ({ catalogue, currency, children }) => (
  <Ctx.Provider value={{ whatsapp: catalogue.settings.whatsapp, currency }}>{children}</Ctx.Provider>
);

// A WhatsApp click-to-chat link with the voucher, price shown and service already in the message.
export const EnquireLink: React.FC<{ voucher?: Voucher | null; service?: Service | null; callback?: boolean; note?: string; className?: string; label?: string; children: React.ReactNode }> = ({ voucher, service, callback, note, className, label, children }) => {
  const { whatsapp, currency } = useContext(Ctx);
  return (
    <a href={whatsappUrl(whatsapp, { voucher, currency, service, callback, note })} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>
      {children}
    </a>
  );
};
