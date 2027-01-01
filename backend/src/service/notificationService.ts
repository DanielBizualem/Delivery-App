import { AppError } from "../error/AppError.js";
import * as repo from "../repository/notificationRepository.js";

export async function getReadAlerts(userId: string) {
    return (await repo.findReadAlerts(userId)).map((r) => r.alertId);
}

export async function markAlertsRead(userId: string, ids: unknown) {
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500 ||
        !ids.every((id) => typeof id === "string" && id.length <= 60)) {
        throw new AppError(400, "Invalid notification ids");
    }
    await repo.insertReadAlerts(userId, ids);
}