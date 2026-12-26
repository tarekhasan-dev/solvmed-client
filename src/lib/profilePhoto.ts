"use client";
export function getStoredProfilePhoto(email: string): string {
  if (typeof window === "undefined" || !email) return "";
  try {
    const saved = localStorage.getItem(`solvmed_profile_${email}`);
    if (!saved) return "";
    const data = JSON.parse(saved);
    return typeof data.photo === "string" ? data.photo : "";
  } catch {
    return "";
  }
}
export function notifyProfilePhotoChange(email: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("solvmed:profile-photo", {
      detail: { email },
    })
  );
}
export function subscribeProfilePhoto(
  email: string,
  callback: (photo: string) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  function updatePhoto(changedEmail?: string) {
    if (changedEmail && changedEmail !== email) return;
    callback(getStoredProfilePhoto(email));
  }
  function handleCustomEvent(event: Event) {
    const customEvent = event as CustomEvent<{ email?: string }>;
    updatePhoto(customEvent.detail?.email);
  }
  function handleStorageEvent(event: StorageEvent) {
    if (event.key === `solvmed_profile_${email}`) {
      updatePhoto(email);
    }
  }
  window.addEventListener("solvmed:profile-photo", handleCustomEvent);
  window.addEventListener("storage", handleStorageEvent);
  updatePhoto(email);
  return () => {
    window.removeEventListener("solvmed:profile-photo", handleCustomEvent);
    window.removeEventListener("storage", handleStorageEvent);
  };
}
