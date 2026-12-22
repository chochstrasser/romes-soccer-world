import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { categories, skills } from '../app/skills/skills-data.ts';

test('skills have unique IDs, valid categories and video links, and practice guidance', () => {
  assert.equal(new Set(skills.map(skill => skill.id)).size, skills.length);
  for (const skill of skills) {
    assert.match(skill.id, /^[a-z][a-z-]+$/);
    assert.ok(categories.includes(skill.category));
    assert.match(skill.video.id, /^[A-Za-z0-9_-]{11}$/);
    assert.ok(skill.steps.length >= 3 && skill.drill && skill.tip && skill.demoAlt);
    assert.ok(skill.video.title && skill.video.creator);
  }
  assert.equal(skills.find(skill => skill.id === 'bicycle-kick')?.coachOnly, true);
});

test('each skill has matching GIF and PNG assets with the expected dimensions', () => {
  for (const { id } of skills) {
    const gif = readFileSync(new URL('../public/skills/' + id + '.gif', import.meta.url));
    const png = readFileSync(new URL('../public/skills/' + id + '.png', import.meta.url));
    assert.equal(gif.toString('ascii', 0, 6), 'GIF89a');
    assert.equal(gif.readUInt16LE(6), 520);
    assert.equal(gif.readUInt16LE(8), 292);
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), 520);
    assert.equal(png.readUInt32BE(20), 292);
  }
});
