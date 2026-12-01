export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333',
  serverApiUrl: process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? '',
  whatsappContact: process.env.NEXT_PUBLIC_WHATSAPP_CONTACT ?? 'Atendimento',
};
