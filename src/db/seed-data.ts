import type { SeedCatalog } from "../engine";

export const SEED_IDS = {
  domains: {
    algebraLineal: "11111111-1111-4111-8111-111111111111",
    calculoDiferencial: "22222222-2222-4222-8222-222222222222",
    fundamentosCs: "33333333-3333-4333-8333-333333333333",
  },
  skills: {
    vectores: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    limites: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
    complejidad: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
  },
} as const;

export const seedCatalog: SeedCatalog = {
  domains: [
    {
      id: SEED_IDS.domains.algebraLineal,
      slug: "algebra-lineal",
      title: "Álgebra lineal",
      description:
        "Vectores, matrices y transformaciones lineales para modelar sistemas universitarios.",
      position: 1,
      skills: [
        {
          id: SEED_IDS.skills.vectores,
          domainId: SEED_IDS.domains.algebraLineal,
          slug: "vectores",
          title: "Vectores en R²",
          summary: "Suma, múltiplos y representación de vectores en el plano.",
          position: 1,
          exercises: [
            {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01",
              skillId: SEED_IDS.skills.vectores,
              slug: "vectores-suma-componentes",
              role: "practice",
              kind: "vector",
              prompt: "Calcula (1, 2) + (3, −1).",
              hints: ["Suma componente a componente."],
              answer: { values: [4, 1] },
              solution: { values: [4, 1] },
            },
            {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02",
              skillId: SEED_IDS.skills.vectores,
              slug: "vectores-producto-matriz",
              role: "assessment",
              kind: "matrix",
              prompt: "Escribe la matriz identidad 2×2.",
              hints: ["La diagonal principal vale 1 y el resto 0."],
              answer: {
                values: [
                  [1, 0],
                  [0, 1],
                ],
              },
              solution: {
                values: [
                  [1, 0],
                  [0, 1],
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: SEED_IDS.domains.calculoDiferencial,
      slug: "calculo-diferencial",
      title: "Cálculo diferencial",
      description:
        "Límites, derivadas y razones de cambio para funciones de una variable.",
      position: 2,
      skills: [
        {
          id: SEED_IDS.skills.limites,
          domainId: SEED_IDS.domains.calculoDiferencial,
          slug: "limites",
          title: "Límites básicos",
          summary: "Evalúa límites de funciones polinómicas y racionales simples.",
          position: 1,
          exercises: [
            {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb03",
              skillId: SEED_IDS.skills.limites,
              slug: "limites-polinomio",
              role: "practice",
              kind: "numeric",
              prompt: "Calcula lim x→2 de (x² − 4)/(x − 2).",
              hints: ["Factoriza el numerador como diferencia de cuadrados."],
              answer: { value: 4, tolerance: 0 },
              solution: { value: 4, tolerance: 0 },
            },
            {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb04",
              skillId: SEED_IDS.skills.limites,
              slug: "limites-continuidad-choice",
              role: "assessment",
              kind: "choice",
              prompt: "Si lim x→a f(x) = f(a), entonces f es…",
              hints: ["Revisa la definición de continuidad en un punto."],
              answer: {
                options: [
                  "continua en a",
                  "discontinua en a",
                  "no definida en a",
                ],
                correctIndex: 0,
              },
              solution: {
                options: [
                  "continua en a",
                  "discontinua en a",
                  "no definida en a",
                ],
                correctIndex: 0,
              },
            },
          ],
        },
      ],
    },
    {
      id: SEED_IDS.domains.fundamentosCs,
      slug: "fundamentos-cs",
      title: "Fundamentos de Ciencias de la Computación",
      description:
        "Complejidad, estructuras básicas y razonamiento algorítmico para el primer ciclo.",
      position: 3,
      skills: [
        {
          id: SEED_IDS.skills.complejidad,
          domainId: SEED_IDS.domains.fundamentosCs,
          slug: "complejidad",
          title: "Complejidad temporal",
          summary: "Clasifica el crecimiento asintótico de algoritmos elementales.",
          position: 1,
          exercises: [
            {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb05",
              skillId: SEED_IDS.skills.complejidad,
              slug: "complejidad-busqueda-lineal",
              role: "practice",
              kind: "choice",
              prompt:
                "¿Cuál es la complejidad temporal en el peor caso de una búsqueda lineal?",
              hints: ["En el peor caso hay que recorrer todos los elementos."],
              answer: {
                options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
                correctIndex: 2,
              },
              solution: {
                options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
                correctIndex: 2,
              },
            },
            {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb06",
              skillId: SEED_IDS.skills.complejidad,
              slug: "complejidad-conteo-pasos",
              role: "assessment",
              kind: "numeric",
              prompt:
                "Un bucle recorre n elementos y hace 1 operación constante por elemento. ¿Cuántas operaciones hace si n = 8?",
              hints: ["El costo es proporcional a n."],
              answer: { value: 8 },
              solution: { value: 8 },
            },
          ],
        },
      ],
    },
  ],
};
