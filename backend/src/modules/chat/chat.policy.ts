import type { ConversationType, MaritalStatus } from '../../generated/prisma/enums.js';

export type SendDecision = { allowed: true } | { allowed: false; reason: string };

/**
 * Regras de envio:
 * - só membros da conversa enviam;
 * - casados são terminantemente proibidos no chat privado (ROMANCE); podem usar o do GRUPO.
 */
export function canSendMessage(params: {
  conversationType: ConversationType;
  senderStatus: MaritalStatus;
  isMember: boolean;
}): SendDecision {
  if (!params.isMember) return { allowed: false, reason: 'Você não participa desta conversa' };
  if (params.conversationType === 'ROMANCE' && params.senderStatus !== 'SINGLE') {
    return { allowed: false, reason: 'Pessoas casadas só podem usar o chat do grupo' };
  }
  return { allowed: true };
}
