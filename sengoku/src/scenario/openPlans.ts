// The campaigns that can be chosen for now.
export const OFFERED: string[] = ['cuckoo', 'in-the-way'];
export const notOffered = (id: string): boolean => !OFFERED.includes(id);
