// The campaigns that can be chosen for now: each side's. The whole war is one battle long, and not offered.
export const OFFERED: string[] = ['alexander', 'darius'];
export const notOffered = (id: string): boolean => !OFFERED.includes(id);
