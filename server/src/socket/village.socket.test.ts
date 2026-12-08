// A full match over sockets: the match ends, the overview shows, and the room closes so every player is sent out.
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { io as connect, type Socket } from 'socket.io-client';
import { MAX_PLAYERS, type AckResponse } from '@shisa-revenge/shared';
import { createGameServer, type GameServer } from '../server.js';

let game: GameServer;
let url: string;
const sockets: Socket[] = [];

beforeEach(async () => {
  game = createGameServer(
    { CLIENT_ORIGIN: 'http://localhost:5173' },
    {
      matches: {
        timing: {
          announceMs: 2,
          selectionMs: 15,
          resultMs: 2,
          pickMs: 5,
          villageMs: 300,
          storyGate: false,
          lobbyWaitMs: 50,
          endgameMs: 50,
        },
      },
    },
  );
  await new Promise<void>((resolve) => {
    game.httpServer.listen(0, '127.0.0.1', () => {
      resolve();
    });
  });
  const address = game.httpServer.address() as AddressInfo;
  url = `http://127.0.0.1:${String(address.port)}`;
});

afterEach(async () => {
  for (const socket of sockets.splice(0)) socket.disconnect();
  await game.close();
});

function openSocket(): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = connect(url, { transports: ['websocket'], forceNew: true, reconnection: false });
    sockets.push(socket);
    socket.once('connect', () => {
      resolve(socket);
    });
    socket.once('connect_error', reject);
  });
}

function emitAck<T extends object>(socket: Socket, event: string, payload: unknown) {
  return new Promise<AckResponse<T>>((resolve) => {
    socket.emit(event, payload, (response: AckResponse<T>) => {
      resolve(response);
    });
  });
}

function enter(socket: Socket): Promise<AckResponse<{ roomCode: string; playerId: string }>> {
  return emitAck<{ roomCode: string; playerId: string }>(socket, 'room:enter', {});
}

describe('the room after a match', () => {
  it('closes after the overview and sends every player out', async () => {
    const first = await openSocket();
    const firstSeat = await enter(first);
    if (!firstSeat.ok) throw new Error('enter failed');
    const roomCode = firstSeat.roomCode;

    const ended = new Promise<void>((resolve) => {
      first.once('game:ended', () => {
        resolve();
      });
    });
    const closed = new Promise<void>((resolve) => {
      first.once('room:closed', () => {
        resolve();
      });
    });
    for (let index = 1; index < MAX_PLAYERS; index += 1) {
      const socket = await openSocket();
      await enter(socket);
    }
    await ended;
    await closed;

    // The room never opens a village after a match. It is ended, and players leave it.
    expect(game.registry.find(roomCode)?.phase).toBe('ended');
  }, 20_000);
});
