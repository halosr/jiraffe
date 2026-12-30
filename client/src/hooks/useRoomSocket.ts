import { API_URL } from '@/api/config';
import type { RoomDetails, Session } from '@/types';
import { logoutUser } from '@store/actions/profile.action';
import type { AppDispatch } from '@store/store';
import { getSession } from '@utils/session.utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { io, type Socket } from 'socket.io-client';

type Ack = { ok: true } | { ok: false; msg: string };

/** Joins a planning poker room and keeps its stories and voting round up to date. */
const useRoomSocket = (roomId: number) => {
    const dispatch = useDispatch<AppDispatch>();
    const socketRef = useRef<Socket | null>(null);
    const [room, setRoom] = useState<RoomDetails | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const socket = io(API_URL, {
            transports: ['websocket'],
            // A function, so a reconnect uses the current token
            auth: (callback) => callback({ token: getSession()?.token }),
        });
        socketRef.current = socket;

        // Also runs after a reconnect, which puts the user back in the room
        socket.on('connect', () => {
            socket.emit('join', { roomId }, (ack: Ack) => {
                setIsConnected(ack.ok);
                setError(ack.ok ? '' : ack.msg);
            });
        });
        socket.on('disconnect', () => setIsConnected(false));
        socket.on('connect_error', () => {
            setIsConnected(false);
            if (!getSession()) {
                dispatch(logoutUser());
                return;
            }
            // socket.active is false when the server refused the token, so it will not retry
            setError(socket.active ? 'Can not reach the server. Retrying…' : 'Your session is not valid. Log in again.');
        });
        socket.on('room', setRoom);
        socket.on('session', setSession);

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [roomId, dispatch]);

    const send = useCallback((event: string, payload: object = {}) => {
        setError('');
        socketRef.current?.timeout(5000).emit(event, payload, (timeout: Error | null, ack?: Ack) => {
            if (timeout) {
                setError('The server did not respond. Please try again.');
            } else if (ack && !ack.ok) {
                setError(ack.msg);
            }
        });
    }, []);

    return { room, session, isConnected, error, send };
};

export default useRoomSocket;
