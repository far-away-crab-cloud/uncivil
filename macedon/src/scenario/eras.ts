// The names and eras that the Archives are divided by: whose story it is and when, each with everybody it was fought against.
// `war` is what its campaigns are under in the list of campaigns. `id` is what the campaigns of its battles have in Plan.of (plans.ts). A battle of no campaign, such as the lesson, is in the first.

export const ERAS: readonly { id: string; name: string; war: string }[] = [
  { id: 'asia', name: 'Macedon - Alexander', war: 'Alexander the Great' },
  { id: 'hannibal', name: 'Rome - Punic Wars', war: 'Rome and Carthage' },
  { id: 'gaul', name: 'Rome - Julius Caesar', war: 'Julius Caesar' },
];
