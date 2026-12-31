// The campaigns that can be chosen for now.
export const OFFERED: string[] = ['lionheart', 'saladin'];
export const notOffered = (id: string): boolean => !OFFERED.includes(id);
