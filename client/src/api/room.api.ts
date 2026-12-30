import apiConfig, { HttpMethod, send } from '@/api/config';
import type { Room, RoomDetails } from '@/types';

/** A room is named after its ticket. The title and description describe its first story. */
export function createRoom(room: { name: string; title: string; description: string }) {
    return send<RoomDetails>(apiConfig(HttpMethod.POST, '/rooms', true, room));
}

export function getRooms() {
    return send<Room[]>(apiConfig(HttpMethod.GET, '/rooms', true));
}
