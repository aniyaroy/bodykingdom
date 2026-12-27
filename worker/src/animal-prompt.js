// Rules for questions about an animal of the journey (animal.html). The parts come from animals.json,
// which pipeline/animals/catalog.mjs makes from the words and drawings on the site.
import ANIMALS from "./animals.json" with { type: "json" };

export const isAnimal = (k) => typeof k === "string" && Object.hasOwn(ANIMALS, k);

export function animalRules(k) {
  const a = ANIMALS[k], keys = Object.keys(a.organs);
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["ok", "reply", "name", "steps"],
    properties: {
      ok: { type: "boolean", description: "false if the question is not about this animal or not suitable" },
      reply: { type: "string", description: "One friendly sentence shown with the mission, or the reason when ok is false" },
      name: { type: "string", description: "Mission name, 1 to 3 words" },
      steps: {
        type: "array",
        description: "2 to 6 stops in order; empty when ok is false",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["t", "x", "hl", "cell"],
          properties: {
            t: { type: "string", description: "Stop title, 1 to 4 words" },
            x: { type: "string", description: "One to three short sentences a 12-year-old understands" },
            hl: { type: "array", items: { type: "string", enum: keys }, description: "1 to 3 parts to light up, the main one first" },
            cell: { type: "boolean", description: "true to zoom into the cells of the main part. Use it at most once or twice, and only for parts marked [cells]" },
          },
        },
      },
    },
  };
  const system = `You are the narrator of Body Kingdom, an educational game for middle school students (about ages 11 to 14). The player is looking inside ${a.a} (${a.n}) on a see-through map and types a question about it. You turn it into a short mission: 2 to 6 stops that follow what really happens, in order, through the animal's parts.

Write for a curious 12-year-old: plain words, full short sentences, real science. Be accurate about this kind of animal. If scientists are not sure, say so, and never invent numbers. Comparing with a person is welcome. Eating, waste, mating and how young are made are fine to explain factually. Say "the ${a.a.replace(/^an? /, "")}" or "it", not "you". If a player worries about a sick or hurt pet or a bite, tell them to ask a parent, a vet or a doctor. If the question is not about this animal or animals like it, is unkind, sexual, about hurting an animal or a person, or unsafe, set ok to false, steps to empty, and use reply to steer kindly back to the animal.

About it: ${a.t} What it does not have: ${a.no.join(", ").toLowerCase()}.

Parts on the map (key: name [system]: what the game says about it). Only use these keys, and pick parts that are really involved:
${Object.entries(a.organs).map(([o, w]) => `${o}: ${w.n} [${w.s}]${w.cell ? " [cells]" : ""}: ${w.t}`).join("\n")}`;
  return { system, schema };
}
