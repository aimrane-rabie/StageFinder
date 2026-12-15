import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SKILLS,
  SKILL_COUNT,
  SKILL_GROUPS,
  canonicalSkill,
  canonicalizeSkills,
  searchSkills,
} from "../../shared/skills.js";
import { skillsSchema } from "../validators/commonValidators.js";

describe("Standardized skill catalog", () => {
  it("contains more than 200 skills across multiple categories", () => {
    assert.ok(SKILL_COUNT > 200);
    assert.ok(SKILL_GROUPS.length >= 8);
    assert.ok(SKILL_GROUPS.every((group) => group.skills.length > 0));
  });

  it("contains unique canonical names", () => {
    const names = SKILLS.map((skill) => skill.name.toLowerCase());
    assert.equal(new Set(names).size, names.length);
  });

  it("canonicalizes common aliases and casing", () => {
    assert.equal(canonicalSkill("js"), "JavaScript");
    assert.equal(canonicalSkill("reactjs"), "React");
    assert.equal(canonicalSkill("NodeJS"), "Node.js");
    assert.equal(canonicalSkill("postgres"), "PostgreSQL");
    assert.equal(canonicalSkill("mongo"), "MongoDB");
    assert.equal(canonicalSkill("project manager"), "Project Management");
    assert.deepEqual(canonicalizeSkills(["js", "react", "REACT"]), ["JavaScript", "React"]);
  });

  it("returns null for skills outside the catalog", () => {
    assert.equal(canonicalSkill("Quantum Basket Weaving"), null);
  });

  it("suggests skills from the first letters", () => {
    const react = searchSkills("rea").map((skill) => skill.name);
    const management = searchSkills("man").map((skill) => skill.name);

    assert.deepEqual(react.slice(0, 2), ["React", "React Native"]);
    assert.ok(management.includes("Manufacturing"));
    assert.ok(management.includes("Risk Management"));
    assert.equal(searchSkills("node")[0].name, "Node.js");
  });

  it("canonicalizes skill arrays in API validation", () => {
    const result = skillsSchema.safeParse(["js", "reactjs", "nodejs"]);

    assert.equal(result.success, true);
    assert.deepEqual(result.data, ["JavaScript", "React", "Node.js"]);
  });

  it("rejects unknown and duplicate skills in API validation", () => {
    const unknown = skillsSchema.safeParse(["React", "Made Up Skill"]);
    const duplicate = skillsSchema.safeParse(["js", "JavaScript"]);

    assert.equal(unknown.success, false);
    assert.equal(unknown.error.issues[0].path[0], 1);
    assert.match(unknown.error.issues[0].message, /Unknown skill/);
    assert.equal(duplicate.success, false);
    assert.match(duplicate.error.issues[0].message, /already included/);
  });
});
