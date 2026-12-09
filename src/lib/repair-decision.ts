export type RepairAnswers = {
  users: 'personal' | 'pilot' | 'customers';
  journey: 'works' | 'one-gap' | 'blocked';
  scope: 'isolated' | 'wide' | 'unknown';
  release: 'safe' | 'partial' | 'unsafe';
  requirements: 'clear' | 'changing' | 'unknown';
  constraint: 'no' | 'maybe' | 'yes';
};

export type RepairPath = 'repair' | 'stabilise' | 'replace' | 'assess';

export function recommendRepairPath(answers: RepairAnswers): RepairPath {
  if (answers.release !== 'safe' && (answers.users !== 'personal' || answers.journey === 'blocked')) {
    return 'stabilise';
  }

  if (answers.constraint === 'yes' && answers.requirements === 'clear' && answers.scope !== 'unknown') {
    return 'replace';
  }

  if (answers.journey === 'works' && answers.scope === 'isolated' && answers.release === 'safe') {
    return 'repair';
  }

  return 'assess';
}
