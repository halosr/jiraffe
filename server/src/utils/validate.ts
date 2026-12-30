import { ApiError } from "@/utils/error";

/** Returns the trimmed value, or throws a 400 if it is missing, not a string or too long. */
export function requireText(value: unknown, field: string, maxLength?: number): string {
    const text = typeof value === "string" ? value.trim() : "";
    if (!text) {
        throw new ApiError(400, `${field} is required`, "Required request body parameters are missing");
    }
    if (maxLength && text.length > maxLength) {
        throw new ApiError(400, `${field} must be at most ${maxLength} characters`, "Request body parameter is too long");
    }
    return text;
}

/** Room ids are PostgreSQL integers, so anything outside that range can not exist. */
export function requireRoomId(value: unknown): number {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        throw new ApiError(400, "Invalid room id", "The room id must be a positive integer");
    }
    return id;
}
