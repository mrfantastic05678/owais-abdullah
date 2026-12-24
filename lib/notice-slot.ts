/**
 * One slot shared by the floating notices (Otto's speech bubble and the promo
 * card), so a visitor never has two of them on screen at once.
 */
type NoticeOwner = "otto" | "promo";

let owner: NoticeOwner | null = null;
const waiting = new Set<() => void>();

export function canShowNotice(who: NoticeOwner): boolean {
  return owner === null || owner === who;
}

export function holdNotice(who: NoticeOwner) {
  owner = who;
}

export function releaseNotice(who: NoticeOwner) {
  if (owner !== who) return;
  owner = null;
  waiting.forEach((notify) => notify());
}

/** Calls back every time the slot becomes free. Returns the unsubscribe function. */
export function onNoticeFree(callback: () => void): () => void {
  waiting.add(callback);
  return () => waiting.delete(callback);
}
