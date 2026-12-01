import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';
import { AppError } from './errors.js';

export function errorHandler(error: FastifyError, req: FastifyRequest, reply: FastifyReply) {
  if (hasZodFastifySchemaValidationErrors(error)) {
    return reply.status(400).send({
      code: 'VALIDATION_ERROR',
      message: 'Dados inválidos',
      issues: error.validation.map((v) => ({ path: v.instancePath, message: v.message })),
    });
  }
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ code: error.code, message: error.message });
  }
  req.log.error(error);
  return reply.status(500).send({ code: 'INTERNAL_ERROR', message: 'Erro interno' });
}
