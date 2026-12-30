export function getTableHeaders(data: Record<string, unknown>[]): string [] {
    return data.length > 0 ? Object.keys(data[0]) : []
}