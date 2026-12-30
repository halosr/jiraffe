import apiConfig, { HttpMethod, send } from '@/api/config';
import type { Story } from '@/types';

export function createStory(story: { id: string; title: string; description: string; roomId: number }) {
    return send<Story>(apiConfig(HttpMethod.POST, '/stories', true, story));
}

export function getStories() {
    return send<Story[]>(apiConfig(HttpMethod.GET, '/stories', true));
}
