export const students = [
  { id: 1, name: "Nirjala", course: "BSC" },
  { id: 2, name: "Norman", course: "BSC" },
  { id: 3, name: "Nikesh", course: "BSC" },
  { id: 4, name: "Samir", course: "BSC" },
];

let nextId = 5;

export function generateId() {
  return nextId++;
}
