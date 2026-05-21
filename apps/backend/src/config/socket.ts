import { Server } from "socket.io";

let ioRef: Server | null = null;

export const setSocketIO = (io: Server) => {
  ioRef = io;
};

export const emitRealtimeEvent = (event: string, payload: unknown) => {
  if (!ioRef) return;
  ioRef.emit(event, payload);
};
