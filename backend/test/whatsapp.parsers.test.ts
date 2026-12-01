import { describe, expect, it } from 'vitest';
import { parseEvolution, parseMeta } from '../src/modules/whatsapp/whatsapp.parsers.js';

const evo = (data: object, extra: object = {}) => ({ event: 'messages.upsert', instance: 'turimo', data, ...extra });

describe('parseEvolution', () => {
  it('extrai texto e telefone', () => {
    const r = parseEvolution(evo({ key: { id: 'A1', remoteJid: '5531999990000@s.whatsapp.net' }, message: { conversation: 'quais viagens?' } }), 'turimo');
    expect(r).toEqual([{ externalId: 'A1', fromPhone: '5531999990000', text: 'quais viagens?', raw: expect.anything() }]);
  });

  it('aceita o nome do evento em maiúsculas (MESSAGES_UPSERT)', () => {
    const r = parseEvolution(evo({ key: { id: 'A2', remoteJid: '5531999990000@s.whatsapp.net' }, message: { extendedTextMessage: { text: 'oi' } } }, { event: 'MESSAGES_UPSERT' }), 'turimo');
    expect(r[0]?.text).toBe('oi');
  });

  it('ignora eco do que enviamos, grupos e outras instâncias', () => {
    expect(parseEvolution(evo({ key: { id: 'B', fromMe: true, remoteJid: '5531999990000@s.whatsapp.net' } }), 'turimo')).toEqual([]);
    expect(parseEvolution(evo({ key: { id: 'C', remoteJid: '123@g.us' } }), 'turimo')).toEqual([]);
    expect(parseEvolution(evo({ key: { id: 'D', remoteJid: '5531999990000@s.whatsapp.net' } }, { instance: 'outra' }), 'turimo')).toEqual([]);
  });

  it('contato por LID usa o telefone de remoteJidAlt', () => {
    const r = parseEvolution(evo({ key: { id: 'E', remoteJid: '998877@lid', remoteJidAlt: '5531988887777@s.whatsapp.net' }, message: { conversation: 'oi' } }), 'turimo');
    expect(r[0]?.fromPhone).toBe('5531988887777');
  });

  it('ignora outros eventos', () => {
    expect(parseEvolution({ event: 'connection.update', data: {} }, 'turimo')).toEqual([]);
  });
});

describe('parseMeta', () => {
  it('extrai mensagens de texto', () => {
    const r = parseMeta({ entry: [{ changes: [{ value: { messages: [{ id: 'w1', from: '5531999990000', type: 'text', text: { body: 'oi' } }] } }] }] });
    expect(r[0]).toMatchObject({ externalId: 'w1', fromPhone: '5531999990000', text: 'oi' });
  });
});
