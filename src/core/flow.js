// مراحل التجربة: توقع ← جرب ← استنتج ← أنجزت. منطق خالص بلا DOM.
export function createFlow(content, { onDone = () => {}, starred = false } = {}) {
  const goalIds = new Set(content.goals.map((g) => g.id));
  const f = {
    stage: 'predict',
    starred,
    prediction: null,
    goalsReached: new Set(),
    choosePredict(i) {
      if (f.stage !== 'predict') return null;
      f.prediction = i;
      f.stage = 'try';
      return { correct: i === content.predict.answer, why: content.predict.why };
    },
    reachGoal(id) {
      if (f.stage !== 'try' || !goalIds.has(id) || f.goalsReached.has(id)) return false;
      f.goalsReached.add(id);
      return true;
    },
    allGoals: () => f.goalsReached.size === goalIds.size,
    missingGoals: () => content.goals.map((g) => g.id).filter((id) => !f.goalsReached.has(id)),
    toConclude() {
      if (f.stage !== 'try' || !f.allGoals()) return false;
      f.stage = 'conclude';
      return true;
    },
    chooseConclude(i) {
      if (f.stage === 'done') return { correct: true, why: content.conclude.why };
      if (f.stage !== 'conclude') return null;
      const correct = i === content.conclude.answer;
      if (correct) {
        f.stage = 'done';
        f.starred = true;
        onDone();
      }
      return { correct, why: content.conclude.why };
    },
    restart() {
      f.stage = 'predict';
      f.prediction = null;
      f.goalsReached = new Set();
    },
  };
  return f;
}
