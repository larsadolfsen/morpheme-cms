import assert from 'node:assert/strict';
import { test } from 'node:test';
import { settleCopies } from './settleCopies.mjs';

test("the editor asks once which page is the original where the commits can't tell, and sends only what a person chose", async () => {
  const plans = ['plans.md', 'plans-copy.md'];
  const team = ['team.md', 'team-copy.md'];
  const asked = [];
  const sent = [];
  let isStopped = false;
  const settle = (choose) =>
    settleCopies({
      repair: async (answer) => {
        if (answer) sent.push(answer);
        return [plans, team].filter((pages) => !sent.some(({ choices }) => choices === pages));
      },
      choose: async (pages) => {
        asked.push(pages);
        return choose(pages);
      },
      isStopped: () => isStopped,
    });

  await settle((pages) => (pages === team ? 'team-copy.md' : undefined));
  assert.deepEqual(asked, [plans, team]);
  assert.deepEqual(sent, [{ original: 'team-copy.md', choices: team }]);

  await settle(() => undefined);
  assert.deepEqual(asked, [plans, team, plans]);
  isStopped = true;
  await settle(() => assert.fail('a closed editor asks'));
});
