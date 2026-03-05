export interface ExerciseLibraryItem {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  gifUrl: string; // Keeping the name gifUrl to avoid breaking types, but using JPGs
  target: string;
}

const BASE_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

export const EXERCISE_LIBRARY: ExerciseLibraryItem[] = [
  {
    id: "push-up",
    name: "Flexão Regular",
    bodyPart: "peito",
    equipment: "peso do corpo",
    gifUrl: `${BASE_URL}Pushups/0.jpg`,
    target: "peitorais"
  },
  {
    id: "diamond-push-up",
    name: "Flexão Diamante",
    bodyPart: "peito",
    equipment: "peso do corpo",
    gifUrl: `${BASE_URL}Diamond_Pushups/0.jpg`,
    target: "tríceps"
  },
  {
    id: "pull-up",
    name: "Barra Fixa (Pullup)",
    bodyPart: "costas",
    equipment: "peso do corpo",
    gifUrl: `${BASE_URL}Pullups/0.jpg`,
    target: "dorsais"
  },
  {
    id: "dips",
    name: "Paralelas (Dip)",
    bodyPart: "peito",
    equipment: "peso do corpo",
    gifUrl: `${BASE_URL}Dips/0.jpg`,
    target: "peitorais"
  },
  {
    id: "chin-up",
    name: "Barra Supinada (Chinup)",
    bodyPart: "costas",
    equipment: "peso do corpo",
    gifUrl: `${BASE_URL}Chin-Ups/0.jpg`,
    target: "bíceps"
  },
  {
    id: "inverted-row",
    name: "Remada Australiana",
    bodyPart: "costas",
    equipment: "peso do corpo",
    gifUrl: `${BASE_URL}Inverted_Row/0.jpg`,
    target: "trapézio"
  }
];
