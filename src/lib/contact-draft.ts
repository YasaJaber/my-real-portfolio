export const CONTACT_DRAFT_EVENT = "portfolio:contact-draft";

let pendingDraft = "";

export function queueContactDraft(draft: string) {
  pendingDraft = draft;
  window.dispatchEvent(new Event(CONTACT_DRAFT_EVENT));
}

export function takeContactDraft() {
  const draft = pendingDraft;
  pendingDraft = "";
  return draft;
}
