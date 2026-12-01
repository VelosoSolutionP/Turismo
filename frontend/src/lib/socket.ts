'use client';
import { io, type Socket } from 'socket.io-client';
import { config } from './config';
import { tokenStore } from './api';

let socket: Socket | null = null;

/** Conexão única por aba; reconecta com o token atual. */
export function getSocket(): Socket | null {
  const token = tokenStore.get();
  if (!token) return null;
  if (!socket) {
    socket = io(config.apiUrl, { auth: { token }, transports: ['websocket'] });
  }
  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
}
