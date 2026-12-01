export type ChatActor = { id: string; role: string };
export const isChatAdmin = (actor: ChatActor) => ["ADMIN", "SUPER_ADMIN"].includes(actor.role);
export function canReadChat(actor: ChatActor, thread: { studentId: string; recipientId: string | null }) {
  return thread.studentId === actor.id || thread.recipientId === actor.id || (thread.recipientId === null && isChatAdmin(actor));
}
export function conversationKey(studentId: string, recipientId: string | null) {
  return recipientId ? `peer:${[studentId, recipientId].sort().join(":")}` : `support:${studentId}`;
}
