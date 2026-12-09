export type RepairAnswers = {
  users: 'personal' | 'pilot' | 'customers';
  journey: 'works' | 'one-gap' | 'blocked';
  scope: 'isolated' | 'wide' | 'unknown';
  release: 'safe' | 'partial' | 'unsafe';
  requirements: 'clear' | 'changing' | 'unknown';
  constraint: 'no' | 'maybe' | 'yes';
};

export type RepairPath = 'repair' | 'refactor' | 'stabilise' | 'rebuild' | 'assess';

export function recommendRepairPath(answers: RepairAnswers): RepairPath {
  if (answers.release !== 'safe' && (answers.users !== 'personal' || answers.journey === 'blocked')) {
    return 'stabilise';
  }

  if (
    answers.constraint === 'yes' &&
    answers.requirements === 'clear' &&
    answers.scope === 'wide' &&
    answers.journey === 'blocked'
  ) {
    return 'rebuild';
  }

  if (
    answers.journey === 'works' &&
    answers.scope === 'wide' &&
    answers.release === 'safe' &&
    answers.requirements === 'clear' &&
    answers.constraint !== 'yes'
  ) {
    return 'refactor';
  }

  if (answers.constraint === 'yes' && answers.requirements === 'clear') {
    return 'assess';
  }

  if (answers.journey === 'works' && answers.scope === 'isolated' && answers.release === 'safe') {
    return 'repair';
  }

  return 'assess';
}
