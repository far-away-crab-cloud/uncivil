// The campaigns that can be chosen for now.
export const OFFERED: string[] = ['napoleon', 'coalition'];
export const notOffered = (id: string): boolean => !OFFERED.includes(id);
