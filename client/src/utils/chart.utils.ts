import type { Status, Story } from '@/types';

export interface ChartPoint {
    label: string;
    value: number;
    /** Reads as a full sentence in the tooltip and to screen readers. */
    description: string;
}

const plural = (count: number, noun: string, nouns: string) => `${count} ${count === 1 ? noun : nouns}`;

export function countByStatus(items: { status: Status }[]): Record<Status, number> {
    const counts: Record<Status, number> = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    items.forEach(({ status }) => (counts[status] += 1));
    return counts;
}

/** How many stories were given each card. */
export function getEstimateDistribution(stories: Story[], cards: number[]): ChartPoint[] {
    return cards.map((card) => {
        const value = stories.filter((story) => story.estimate === card).length;
        return {
            label: String(card),
            value,
            description: `${plural(value, 'story', 'stories')} estimated at ${plural(card, 'point', 'points')}`,
        };
    });
}

/** Points per week, oldest first, ending with the current week. Weeks start on Monday, in local time. */
export function getWeeklyPoints(stories: Story[], weeks: number, now = new Date()): ChartPoint[] {
    // Built from calendar dates, so a daylight saving change does not shift a week
    const monday = (weeksAgo: number) =>
        new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) - weeksAgo * 7);

    return Array.from({ length: weeks }, (_, index) => {
        const start = monday(weeks - 1 - index);
        const end = monday(weeks - 2 - index);
        const value = stories
            .filter(({ estimate, updatedAt }) => {
                const savedAt = new Date(updatedAt);
                return estimate !== null && savedAt >= start && savedAt < end;
            })
            .reduce((sum, story) => sum + (story.estimate ?? 0), 0);
        const label = start.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
        return { label, value, description: `${plural(value, 'point', 'points')} in the week of ${label}` };
    });
}
