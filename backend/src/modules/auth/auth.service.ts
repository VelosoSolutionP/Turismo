import bcrypt from 'bcryptjs';
import type { Database } from '../../infra/database.js';
import { AppError, ConflictError, NotFoundError } from '../../shared/errors.js';
import type { RegisterInput, UpdateProfileInput } from './auth.schemas.js';

const publicUser = {
  id: true, name: true, email: true, phone: true, role: true, maritalStatus: true,
  gender: true, interestedIn: true, birthDate: true, bio: true, cupidOptIn: true, createdAt: true,
} as const;

export class AuthService {
  constructor(private readonly db: Database) {}

  async register(input: RegisterInput) {
    const exists = await this.db.user.findUnique({ where: { email: input.email }, select: { id: true } });
    if (exists) throw new ConflictError('E-mail já cadastrado');

    const { password, ...data } = input;
    return this.db.user.create({
      data: { ...data, interestedIn: data.interestedIn ?? null, passwordHash: await bcrypt.hash(password, 10) },
      select: publicUser,
    });
  }

  async login(email: string, password: string) {
    const user = await this.db.user.findUnique({ where: { email } });
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) throw new AppError('E-mail ou senha inválidos', 401, 'UNAUTHORIZED');
    return { id: user.id, role: user.role };
  }

  async me(userId: string) {
    const user = await this.db.user.findUnique({ where: { id: userId }, select: publicUser });
    if (!user) throw new NotFoundError('Usuário');
    return user;
  }

  /**
   * Ao virar casado(a): sai do Cupido e perde acesso aos chats privados (regra de negócio).
   */
  async updateProfile(userId: string, input: UpdateProfileInput) {
    const current = await this.me(userId);
    const maritalStatus = input.maritalStatus ?? current.maritalStatus;
    if (maritalStatus === 'MARRIED' && input.cupidOptIn) {
      throw new AppError('O Cupido é só para solteiros', 422, 'ROMANCE_FORBIDDEN');
    }

    return this.db.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { ...input, ...(maritalStatus === 'MARRIED' ? { cupidOptIn: false } : {}) },
        select: publicUser,
      });
      if (maritalStatus === 'MARRIED') {
        await tx.conversationMember.deleteMany({ where: { userId, conversation: { type: 'ROMANCE' } } });
      }
      return user;
    });
  }
}
