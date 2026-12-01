import { describe, expect, it } from 'vitest';
import { canSendMessage } from '../src/modules/chat/chat.policy.js';

describe('chat.policy', () => {
  it('casado pode falar no grupo', () => {
    expect(canSendMessage({ conversationType: 'GROUP', senderStatus: 'MARRIED', isMember: true }).allowed).toBe(true);
  });

  it('casado é proibido no chat privado', () => {
    const r = canSendMessage({ conversationType: 'ROMANCE', senderStatus: 'MARRIED', isMember: true });
    expect(r.allowed).toBe(false);
  });

  it('solteiro com match conversa no privado', () => {
    expect(canSendMessage({ conversationType: 'ROMANCE', senderStatus: 'SINGLE', isMember: true }).allowed).toBe(true);
  });

  it('quem não é membro não envia', () => {
    expect(canSendMessage({ conversationType: 'GROUP', senderStatus: 'SINGLE', isMember: false }).allowed).toBe(false);
  });
});
