// The campaigns that can be chosen for now: each side's of each war. All the battles together are no war, and not offered.
export const OFFERED: string[] = ['alexander', 'darius', 'rome', 'carthage', 'caesar', 'gaul', 'die', 'best-men'];
export const notOffered = (id: string): boolean => !OFFERED.includes(id);
