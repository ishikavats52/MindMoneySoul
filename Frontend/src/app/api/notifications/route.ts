import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { ddbQuery, ddbUpdate } from "@/lib/db";
import type { NotificationItem } from "@/lib/db-types";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ notifications: [] });
  }

  const notifications = await ddbQuery<NotificationItem>({
    pkValue: `USER#${user.id}`,
    skPrefix: "NOTIF#",
    scanIndexForward: false,
    limit: 20,
  });
  return NextResponse.json({ notifications });
}

export async function PATCH() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const notifications = await ddbQuery<NotificationItem>({
    pkValue: `USER#${user.id}`,
    skPrefix: "NOTIF#",
  });

  await Promise.all(
    notifications
      .filter((n) => !n.isRead)
      .map((n) =>
        ddbUpdate({
          pk: n.PK,
          sk: n.SK,
          updates: { isRead: true },
        })
      )
  );
  return NextResponse.json({ ok: true });
}
