/**
 * 24-Week Training Program — Restructured for Longevity
 *
 * STATS: 82kg BW, 178cm, 26M
 * START: Squat 100x5, Bench 60x5, DL 140x3, OHP 50x3, Pull-ups 3 BW, Dips +10x8
 * TARGET: Squat 125x5, Bench 77.5x5, DL 170x3, OHP 60x3, Pull-ups 12-15 BW, Dips +25x8
 *
 * Structure: Plyo → 3 Core → 1 Aesthetic (5 exercises/day)
 * Mon: Trap Bar Jump → Squat → OHP → Pull-ups (easy) → Face Pull → Lateral Raise
 * Wed: Plyo Push-up → Bench → Pull-ups AMRAP → Row → Bicep Curl
 * Fri: Broad Jump → Deadlift → Dips → RDL → Lat Pulldown
 * Sat: Hang Clean → BSS → Face Pull → Ab Wheel → Pallof Press → Calf Raise → Long Run
 *
 * Running: Tue=easy, Thu=quality (alternating intervals/tempo), Sat=long easy
 * One hard run per week. 80/20 intensity split.
 */

const r = (w) => Math.round(w * 4) / 4;

// ============================================================
// PHASE 1: Linear Progression (Weeks 1-8)
// Squat +2.5/session, Bench +1.25/session, DL +2.5/session, OHP +1.25/session
// ============================================================

function linearWeek(week) {
  const PROG = { 1: 0, 2: 1, 3: 2, 5: 3, 6: 4, 7: 5 };
  const isDl = week === 4 || week === 8;
  const p = isDl ? 0 : PROG[week];

  const sq  = isDl ? r((100 + (week === 4 ? 5 : 12.5)) * 0.7) : r(100 + p * 2.5);
  const bn  = isDl ? r((60 + (week === 4 ? 2.5 : 6.25)) * 0.7) : r(60 + p * 1.25);
  const dl  = isDl ? r((140 + (week === 4 ? 5 : 12.5)) * 0.7) : r(140 + p * 2.5);
  const ohp = isDl ? r((50 + (week === 4 ? 2.5 : 6.25)) * 0.7) : r(50 + p * 1.25);
  const row = isDl ? r((70 + (week === 4 ? 5 : 12.5)) * 0.7) : r(70 + p * 2.5);

  const dipW = isDl ? 5 : r(10 + p * 2.5);
  const sn = isDl ? 3 : 5;
  const tag = isDl ? ' [DELOAD]' : '';

  const facePl   = isDl ? 15 : 25;
  const latRaise = isDl ? 7.5 : 12.5;
  const curl     = isDl ? 7.5 : 12.5;
  const latPd    = isDl ? 35 : 50;
  const bssW     = isDl ? 0 : r(10 + Math.min(p, 3) * 2.5);
  const calfW    = isDl ? 25 : 40;
  const kbW      = isDl ? 12 : 16;
  const tbJump   = isDl ? 20 : 30;

  return {
    week, phase: 1, type: isDl ? 'deload' : 'normal',
    strength: {
      mon: {
        title: `Squat + OHP${tag}`,
        exercises: [
          { name: 'Trap Bar Jump', sets: 3, reps: 3, weight: tbJump, rest: 90, note: 'explosive, step back down' },
          { name: 'Back Squat', sets: sn, reps: 5, weight: sq, rest: 180, rpe: 'RPE 7-8' },
          { name: 'Overhead Press', sets: sn, reps: 5, weight: ohp, rest: 150, rpe: 'RPE 7-8' },
          { name: 'Pull-ups', sets: 3, reps: isDl ? 3 : 5, weight: 0, rest: 90, note: 'easy effort, during OHP rest periods' },
          { name: 'Face Pull', sets: 3, reps: 15, weight: facePl, rest: 60 },
          { name: 'Lateral Raise', sets: 3, reps: 15, weight: latRaise, rest: 60, note: 'each hand' },
        ],
      },
      wed: {
        title: `Bench + Pull-ups${tag}`,
        exercises: [
          { name: 'Plyo Push-up', sets: 3, reps: 5, weight: 0, rest: 60, note: 'explosive, hands leave floor' },
          { name: 'Bench Press', sets: sn, reps: 5, weight: bn, rest: 180, rpe: 'RPE 7-8' },
          { name: 'Pull-ups', sets: isDl ? 3 : 5, reps: isDl ? 3 : 5, weight: 0, rest: 150, note: isDl ? 'submaximal' : 'AMRAP each set' },
          { name: 'Barbell Row', sets: isDl ? 3 : 4, reps: 8, weight: row, rest: 120 },
          { name: 'Bicep Curl', sets: 3, reps: 12, weight: curl, rest: 60, note: 'each hand' },
        ],
      },
      fri: {
        title: `Deadlift + Dips${tag}`,
        exercises: [
          { name: 'Broad Jump', sets: 3, reps: 3, weight: 0, rest: 90, note: 'max distance, full reset each rep' },
          { name: 'Deadlift', sets: isDl ? 2 : 3, reps: isDl ? 5 : 3, weight: dl, rest: 210, rpe: 'RPE 7-8' },
          { name: 'Weighted Dips', sets: isDl ? 3 : 4, reps: 8, weight: dipW, rest: 150 },
          { name: 'Romanian Deadlift', sets: 3, reps: 10, weight: r(dl * 0.55), rest: 120 },
          { name: 'Lat Pulldown', sets: 3, reps: 12, weight: latPd, rest: 90 },
        ],
      },
      sat: isDl ? {
        title: `Light Full Body${tag}`,
        exercises: [
          { name: 'Goblet Squat', sets: 2, reps: 10, weight: 20, rest: 90 },
          { name: 'Push-ups', sets: 2, reps: 15, weight: 0, rest: 60 },
          { name: 'Band Pull-aparts', sets: 2, reps: 15, weight: 0, rest: 60 },
        ],
      } : {
        title: 'Hypertrophy + Conditioning',
        exercises: [
          { name: 'Hang Power Clean', sets: 3, reps: 3, weight: isDl ? 30 : r(40 + Math.min(p, 3) * 2.5), rest: 90, note: 'explosive hip extension, catch in quarter squat' },
          { name: 'Bulgarian Split Squat', sets: 3, reps: 10, weight: bssW, rest: 90, note: 'each leg' },
          { name: 'Face Pull', sets: 3, reps: 15, weight: facePl, rest: 60 },
          { name: 'Ab Wheel', sets: 3, reps: 10, weight: 0, rest: 60 },
          { name: 'Pallof Press', sets: 3, reps: 10, weight: 0, rest: 60, note: 'each side, cable or band' },
          { name: 'Standing Calf Raise', sets: 3, reps: 15, weight: calfW, rest: 60 },
        ],
      },
    },
  };
}

// ============================================================
// PHASE 2: Wendler 5/3/1 (Weeks 9-16)
// TMs: Squat 108, Bench 65, DL 148.5, OHP 52 (Cycle 1)
//       Squat 113, Bench 67.5, DL 153.5, OHP 54.5 (Cycle 2)
// ============================================================

const WENDLER = {
  '5s': [[0.65, 5], [0.75, 5], [0.85, 5]],
  '3s': [[0.70, 3], [0.80, 3], [0.90, 3]],
  '1s': [[0.75, 5], [0.85, 3], [0.95, 1]],
  deload: [[0.40, 5], [0.50, 5], [0.60, 5]],
};

function wendlerSets(tm, type) {
  return WENDLER[type].map(([pct, reps]) => ({ weight: r(tm * pct), reps }));
}

function wendlerExercise(name, tm, type, rest, rpe) {
  const sets = wendlerSets(tm, type);
  return {
    name, sets: sets.length, reps: sets.map(s => s.reps).join('/'),
    weight: sets.map(s => s.weight).join('/'), rest,
    note: type !== 'deload' ? 'last set AMRAP' : '',
    rpe, wendlerSets: sets,
  };
}

function phase2Week(week) {
  const types = { 9: '5s', 10: '3s', 11: '1s', 12: 'deload', 13: '5s', 14: '3s', 15: '1s', 16: 'deload' };
  const wt = types[week];
  const isDl = wt === 'deload';
  const cn = week <= 12 ? 1 : 2;

  const tm = cn === 1
    ? { sq: 108, bn: 65, dl: 148.5, ohp: 52 }
    : { sq: 113, bn: 67.5, dl: 153.5, ohp: 54.5 };

  const tag = isDl ? ' [DELOAD]' : '';

  const facePl   = isDl ? 17.5 : 27.5;
  const latRaise = isDl ? 10 : 15;
  const curl     = isDl ? 7.5 : 15;
  const latPd    = isDl ? 40 : 55;
  const calfW    = isDl ? 30 : 50;
  const kbW      = isDl ? 12 : 20;
  const tbJump   = isDl ? 20 : 35;

  const dipBase = 15 + (cn - 1) * 2.5;
  const dipW = isDl ? 5 : r(dipBase + ({ '5s': 0, '3s': 2.5, '1s': 5 }[wt] || 0));
  const dipR = isDl ? 10 : (wt === '5s' ? 8 : wt === '3s' ? 6 : 5);
  const rowBase = 80 + (cn - 1) * 5;
  const rowW = isDl ? r(rowBase * 0.7) : r(rowBase + ({ '5s': 0, '3s': 2.5, '1s': 5 }[wt] || 0));
  const bssW = isDl ? 5 : 17.5;

  return {
    week, phase: 2, type: isDl ? 'deload' : wt,
    strength: {
      mon: {
        title: `Squat + OHP (${wt})${tag}`,
        exercises: [
          { name: 'Trap Bar Jump', sets: 3, reps: 3, weight: tbJump, rest: 90, note: 'explosive, step back down' },
          wendlerExercise('Back Squat', tm.sq, wt, 180, 'RPE 8'),
          wendlerExercise('Overhead Press', tm.ohp, wt, 150, 'RPE 8'),
          { name: 'Pull-ups', sets: 3, reps: 5, weight: 0, rest: 90, note: 'easy effort, during OHP rest periods' },
          { name: 'Face Pull', sets: 3, reps: 15, weight: facePl, rest: 60 },
          { name: 'Lateral Raise', sets: 3, reps: 15, weight: latRaise, rest: 60, note: 'each hand' },
        ],
      },
      wed: {
        title: `Bench + Pull-ups (${wt})${tag}`,
        exercises: [
          { name: 'Plyo Push-up', sets: 3, reps: 5, weight: 0, rest: 60, note: 'explosive, hands leave floor' },
          wendlerExercise('Bench Press', tm.bn, wt, 180, 'RPE 8'),
          { name: 'Pull-ups', sets: isDl ? 3 : 5, reps: 5, weight: 0, rest: 150, note: isDl ? 'submaximal' : 'AMRAP, target 30-40 total' },
          { name: 'Barbell Row', sets: isDl ? 3 : 4, reps: wt === '1s' ? 6 : 8, weight: rowW, rest: 120 },
          { name: 'Bicep Curl', sets: 3, reps: 12, weight: curl, rest: 60, note: 'each hand' },
        ],
      },
      fri: {
        title: `Deadlift + Dips (${wt})${tag}`,
        exercises: [
          { name: 'Broad Jump', sets: 3, reps: 3, weight: 0, rest: 90, note: 'max distance, full reset each rep' },
          wendlerExercise('Deadlift', tm.dl, wt, 210, 'RPE 8'),
          { name: isDl ? 'Dips' : 'Weighted Dips', sets: isDl ? 3 : 4, reps: dipR, weight: dipW, rest: 150 },
          { name: 'Romanian Deadlift', sets: 3, reps: wt === '1s' ? 8 : 10, weight: isDl ? r(tm.dl * 0.4) : r(tm.dl * 0.55), rest: 120 },
          { name: 'Lat Pulldown', sets: 3, reps: 12, weight: latPd, rest: 90 },
        ],
      },
      sat: isDl ? {
        title: `Light Full Body${tag}`,
        exercises: [
          { name: 'Goblet Squat', sets: 2, reps: 10, weight: 22.5, rest: 90 },
          { name: 'Push-ups', sets: 2, reps: 15, weight: 0, rest: 60 },
          { name: 'Band Pull-aparts', sets: 2, reps: 15, weight: 0, rest: 60 },
        ],
      } : {
        title: 'Hypertrophy + Conditioning',
        exercises: [
          { name: 'Hang Power Clean', sets: 3, reps: 3, weight: isDl ? 30 : r(45 + (cn - 1) * 5), rest: 90, note: 'explosive hip extension, catch in quarter squat' },
          { name: 'Bulgarian Split Squat', sets: 3, reps: 10, weight: bssW, rest: 90, note: 'each leg' },
          { name: 'Face Pull', sets: 3, reps: 15, weight: facePl, rest: 60 },
          { name: 'Ab Wheel', sets: 3, reps: 10, weight: 0, rest: 60 },
          { name: 'Pallof Press', sets: 3, reps: 10, weight: 0, rest: 60, note: 'each side, cable or band' },
          { name: 'Standing Calf Raise', sets: 3, reps: 15, weight: calfW, rest: 60 },
        ],
      },
    },
  };
}

// ============================================================
// PHASE 3: Peaking (Weeks 17-24)
// TMs: Squat 118, Bench 70, DL 158.5, OHP 57 (Cycle 3)
//       Squat 122, Bench 72.5, DL 163.5, OHP 59 (Cycle 4)
// ============================================================

function phase3Week(week) {
  const types = { 17: '5s', 18: '3s', 19: '1s', 20: 'test', 21: '5s', 22: '3s', 23: '1s', 24: 'test' };
  const wt = types[week];
  const isTest = wt === 'test';
  const cn = week <= 20 ? 3 : 4;
  const tm = cn === 3
    ? { sq: 118, bn: 70, dl: 158.5, ohp: 57 }
    : { sq: 122, bn: 72.5, dl: 163.5, ohp: 59 };

  const facePl = 30, latRaise = 17.5, curl = 15, latPd = 60, calfW = 55;
  const dipBase = 20 + (cn - 3) * 2.5;

  if (isTest) {
    const tSq = week === 20 ? 120 : 125, tBn = week === 20 ? 72.5 : 77.5;
    const tDl = week === 20 ? 165 : 170, tOhp = week === 20 ? 57.5 : 60;
    const tDip = week === 20 ? 20 : 25;
    return {
      week, phase: 3, type: 'test',
      strength: {
        mon: {
          title: 'SQUAT + OHP TEST',
          exercises: [
            { name: 'Back Squat', sets: 6, reps: '10/5/3/2/1/5', weight: `${r(tSq*0.4)}/${r(tSq*0.6)}/${r(tSq*0.75)}/${r(tSq*0.85)}/${r(tSq*0.92)}/${tSq}`, rest: 240, note: `TARGET: ${tSq}kg x 5` },
            { name: 'Overhead Press', sets: 6, reps: '10/5/3/2/1/3', weight: `${r(tOhp*0.4)}/${r(tOhp*0.6)}/${r(tOhp*0.75)}/${r(tOhp*0.85)}/${r(tOhp*0.92)}/${tOhp}`, rest: 210, note: `TARGET: ${tOhp}kg x 3` },
          ],
        },
        wed: {
          title: 'BENCH + PULL-UP TEST',
          exercises: [
            { name: 'Bench Press', sets: 6, reps: '10/5/3/2/1/5', weight: `${r(tBn*0.4)}/${r(tBn*0.6)}/${r(tBn*0.75)}/${r(tBn*0.85)}/${r(tBn*0.92)}/${tBn}`, rest: 240, note: `TARGET: ${tBn}kg x 5` },
            { name: 'Pull-ups', sets: 4, reps: '5/5/5/MAX', weight: 0, rest: 180, note: `Target: ${week === 20 ? '10' : '12-15'}+ reps on last set` },
          ],
        },
        fri: {
          title: 'DEADLIFT + DIPS TEST',
          exercises: [
            { name: 'Deadlift', sets: 6, reps: '10/5/3/2/1/3', weight: `${r(tDl*0.4)}/${r(tDl*0.6)}/${r(tDl*0.75)}/${r(tDl*0.85)}/${r(tDl*0.92)}/${tDl}`, rest: 270, note: `TARGET: ${tDl}kg x 3` },
            { name: 'Weighted Dips', sets: 3, reps: '10/8/8', weight: `5/12.5/${tDip}`, rest: 150, note: `TARGET: +${tDip}kg x 8` },
          ],
        },
        sat: {
          title: week === 20 ? '5K Time Trial Day' : '5K RACE DAY',
          exercises: [
            { name: 'Front Squat', sets: 2, reps: 8, weight: r(tm.sq * 0.35), rest: 90, note: 'very light warm-up only' },
          ],
        },
      },
    };
  }

  const dipW = r(dipBase + ({ '5s': 0, '3s': 2.5, '1s': 5 }[wt] || 0));
  const dipR = wt === '5s' ? 6 : wt === '3s' ? 5 : 4;
  const rowW = r(87.5 + (cn - 3) * 2.5 + ({ '5s': 0, '3s': 2.5, '1s': 5 }[wt] || 0));

  return {
    week, phase: 3, type: wt,
    strength: {
      mon: {
        title: `Squat + OHP (${wt})`,
        exercises: [
          { name: 'Trap Bar Jump', sets: 3, reps: 3, weight: 40, rest: 90, note: 'explosive, step back down' },
          wendlerExercise('Back Squat', tm.sq, wt, 180, 'RPE 8-9'),
          wendlerExercise('Overhead Press', tm.ohp, wt, 150, 'RPE 8-9'),
          { name: 'Pull-ups', sets: 3, reps: 5, weight: 0, rest: 90, note: 'easy effort, during OHP rest periods' },
          { name: 'Face Pull', sets: 3, reps: 15, weight: facePl, rest: 60 },
          { name: 'Lateral Raise', sets: 3, reps: 15, weight: latRaise, rest: 60, note: 'each hand' },
        ],
      },
      wed: {
        title: `Bench + Pull-ups (${wt})`,
        exercises: [
          { name: 'Plyo Push-up', sets: 3, reps: 5, weight: 0, rest: 60, note: 'explosive, hands leave floor' },
          wendlerExercise('Bench Press', tm.bn, wt, 180, 'RPE 8-9'),
          { name: 'Pull-ups', sets: 5, reps: 5, weight: 0, rest: 150, note: 'AMRAP, target 35-50 total' },
          { name: 'Barbell Row', sets: 4, reps: wt === '5s' ? 8 : wt === '3s' ? 6 : 5, weight: rowW, rest: 120 },
          { name: 'Bicep Curl', sets: 3, reps: 12, weight: curl, rest: 60, note: 'each hand' },
        ],
      },
      fri: {
        title: `Deadlift + Dips (${wt})`,
        exercises: [
          { name: 'Broad Jump', sets: 3, reps: 3, weight: 0, rest: 90, note: 'max distance, full reset each rep' },
          wendlerExercise('Deadlift', tm.dl, wt, 210, 'RPE 8-9'),
          { name: 'Weighted Dips', sets: 4, reps: dipR, weight: dipW, rest: 150 },
          { name: 'Romanian Deadlift', sets: 3, reps: wt === '1s' ? 6 : 8, weight: r(tm.dl * 0.55), rest: 120 },
          { name: 'Lat Pulldown', sets: 3, reps: 10, weight: latPd, rest: 90 },
        ],
      },
      sat: {
        title: 'Hypertrophy + Conditioning',
        exercises: [
          { name: 'Hang Power Clean', sets: 3, reps: 3, weight: r(50 + (cn - 3) * 5), rest: 90, note: 'explosive hip extension, catch in quarter squat' },
          { name: 'Bulgarian Split Squat', sets: 3, reps: 10, weight: 20, rest: 90, note: 'each leg' },
          { name: 'Face Pull', sets: 3, reps: 15, weight: facePl, rest: 60 },
          { name: 'Ab Wheel', sets: 3, reps: 12, weight: 0, rest: 60 },
          { name: 'Pallof Press', sets: 3, reps: 10, weight: 0, rest: 60, note: 'each side, cable or band' },
          { name: 'Standing Calf Raise', sets: 3, reps: 15, weight: calfW, rest: 60 },
        ],
      },
    },
  };
}

// ============================================================
// RUNNING PLAN — Tue=easy, Thu=quality, Sat=long easy
// One hard run per week. 80/20 intensity split.
// Proper tapers before every TT.
// ============================================================

const RUNS = {
  1:  { tue: { type: 'easy', dist: 3, pace: '6:00+', detail: '3km easy' }, thu: { type: 'easy', dist: 3, pace: '6:00', detail: '3km easy (base week)' }, sat: { type: 'long', dist: 5, pace: '6:00+', detail: '5km easy' }, total: 11 },
  2:  { tue: { type: 'easy', dist: 3, pace: '6:00+', detail: '3km easy' }, thu: { type: 'easy', dist: 3.5, pace: '6:00', detail: '3.5km easy (base week)' }, sat: { type: 'long', dist: 6, pace: '6:00', detail: '6km easy' }, total: 12.5 },
  3:  { tue: { type: 'easy', dist: 3.5, pace: '6:00+', detail: '3.5km easy' }, thu: { type: 'intervals', dist: 4, pace: '~50s/200m', detail: 'WU 1km, 6x200m fast, CD 1km' }, sat: { type: 'long', dist: 6, pace: '5:45', detail: '6km easy' }, total: 13.5 },
  4:  { tue: { type: 'easy', dist: 3, pace: '6:30', detail: '3km very easy' }, thu: { type: 'easy', dist: 3, pace: '6:30', detail: '3km very easy (deload)' }, sat: { type: 'easy', dist: 4, pace: '6:30', detail: '4km very easy' }, total: 10 },
  5:  { tue: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy' }, thu: { type: 'tempo', dist: 4, pace: '5:15', detail: '1km easy, 2km@5:15, 1km easy' }, sat: { type: 'long', dist: 7, pace: '5:45', detail: '7km easy' }, total: 15 },
  6:  { tue: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy' }, thu: { type: 'intervals', dist: 5, pace: '~1:50/400m', detail: 'WU 1km, 4x400m fast, CD 1km' }, sat: { type: 'long', dist: 7, pace: '5:30', detail: '7km easy' }, total: 16 },
  7:  { tue: { type: 'easy', dist: 3, pace: '6:00', detail: '3km easy' }, thu: { type: 'tempo', dist: 5, pace: '5:05', detail: '1km easy, 3km@5:05, 1km easy' }, sat: { type: 'race', dist: 7, pace: 'all-out', detail: 'WU 1km, 5K TIME TRIAL (target 24:00), CD 1km' }, total: 15 },
  8:  { tue: { type: 'easy', dist: 3, pace: '6:30', detail: '3km very easy' }, thu: { type: 'easy', dist: 3, pace: '6:30', detail: '3km very easy (deload)' }, sat: { type: 'easy', dist: 4, pace: '6:30', detail: '4km very easy' }, total: 10 },
  9:  { tue: { type: 'easy', dist: 4, pace: '5:45', detail: '4km easy' }, thu: { type: 'intervals', dist: 6, pace: '1:45/400m', detail: 'WU 1.5km, 6x400m@1:45, CD 1.5km' }, sat: { type: 'long', dist: 8, pace: '5:30', detail: '8km easy' }, total: 18 },
  10: { tue: { type: 'easy', dist: 4.5, pace: '5:45', detail: '4.5km easy' }, thu: { type: 'tempo', dist: 6, pace: '4:45', detail: '1.5km easy, 3.5km@4:45, 1km easy' }, sat: { type: 'long', dist: 9, pace: '5:20', detail: '9km easy' }, total: 19.5 },
  11: { tue: { type: 'easy', dist: 5, pace: '5:30', detail: '5km easy' }, thu: { type: 'intervals', dist: 7, pace: '3:25/800m', detail: 'WU 1.5km, 5x800m@3:25, CD 1.5km' }, sat: { type: 'long', dist: 9, pace: '5:20', detail: '9km easy' }, total: 21 },
  12: { tue: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy' }, thu: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy (deload)' }, sat: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy' }, total: 12 },
  13: { tue: { type: 'easy', dist: 5, pace: '5:30', detail: '5km easy' }, thu: { type: 'tempo', dist: 6.5, pace: '4:35', detail: '1.5km easy, 4km@4:35, 1km easy' }, sat: { type: 'long', dist: 9, pace: '5:15', detail: '9km easy' }, total: 20.5 },
  14: { tue: { type: 'easy', dist: 5, pace: '5:30', detail: '5km easy' }, thu: { type: 'intervals', dist: 6.5, pace: '4:10/km', detail: 'WU 1.5km, 3x1km@4:10, CD 1.5km' }, sat: { type: 'long', dist: 9, pace: '5:15', detail: '9km easy' }, total: 20.5 },
  15: { tue: { type: 'easy', dist: 3.5, pace: '5:45', detail: '3.5km easy (taper)' }, thu: { type: 'intervals', dist: 4, pace: 'fast', detail: 'WU 1km, 4x400m sharpener, CD 1km' }, sat: { type: 'race', dist: 8, pace: 'all-out', detail: 'WU 1.5km, 5K TIME TRIAL (target 22:00), CD 1.5km' }, total: 15.5 },
  16: { tue: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy' }, thu: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy (deload)' }, sat: { type: 'easy', dist: 4, pace: '6:00', detail: '4km easy' }, total: 12 },
  17: { tue: { type: 'easy', dist: 5, pace: '5:15', detail: '5km easy' }, thu: { type: 'intervals', dist: 8, pace: '3:55/km', detail: 'WU 2km, 5x1km@3:55, CD 1.5km' }, sat: { type: 'long', dist: 10, pace: '5:10', detail: '10km easy' }, total: 23 },
  18: { tue: { type: 'easy', dist: 5, pace: '5:15', detail: '5km easy' }, thu: { type: 'tempo', dist: 7, pace: '4:05', detail: '1.5km easy, 4.5km@4:05, 1km easy' }, sat: { type: 'long', dist: 10, pace: '5:10', detail: '10km easy' }, total: 22 },
  19: { tue: { type: 'easy', dist: 5, pace: '5:15', detail: '5km easy' }, thu: { type: 'intervals', dist: 7.5, pace: '3:10/800m', detail: 'WU 2km, 6x800m@3:10, CD 1.5km' }, sat: { type: 'long', dist: 10, pace: '5:00', detail: '10km easy' }, total: 22.5 },
  20: { tue: { type: 'easy', dist: 3, pace: '5:30', detail: '3km easy (taper)' }, thu: { type: 'intervals', dist: 4.5, pace: 'fast', detail: 'WU 1.5km, 4x400m sharpener, CD 1.5km' }, sat: { type: 'race', dist: 8, pace: 'all-out', detail: 'WU 1.5km, 5K TIME TRIAL (target 20:30-21:00), CD 1.5km' }, total: 15.5 },
  21: { tue: { type: 'easy', dist: 5, pace: '5:15', detail: '5km easy' }, thu: { type: 'intervals', dist: 8, pace: '3:50/km', detail: 'WU 2km, 5x1km@3:50, CD 1.5km' }, sat: { type: 'long', dist: 9, pace: '5:10', detail: '9km easy' }, total: 22 },
  22: { tue: { type: 'easy', dist: 5, pace: '5:15', detail: '5km easy' }, thu: { type: 'tempo', dist: 7.5, pace: '3:58', detail: '1.5km easy, 5km@3:58, 1km easy' }, sat: { type: 'long', dist: 9, pace: '5:00', detail: '9km easy' }, total: 21.5 },
  23: { tue: { type: 'easy', dist: 3, pace: '5:30', detail: '3km easy (taper)' }, thu: { type: 'intervals', dist: 4, pace: 'race pace', detail: 'WU 1km, 3x400m@race pace, CD 1km' }, sat: { type: 'easy', dist: 5, pace: '5:15', detail: '5km easy (legs fresh)' }, total: 12 },
  24: { tue: { type: 'easy', dist: 2, pace: '5:30', detail: '2km very easy' }, thu: { type: 'easy', dist: 2, pace: '5:30', detail: '2km very easy (rest legs)' }, sat: { type: 'race', dist: 8, pace: 'all-out', detail: 'WU 2km, 5K RACE (TARGET: SUB-21:00), CD 1km' }, total: 12 },
};

export const PROGRAM = {
  startDate: '2026-03-09',
  weeks: Array.from({ length: 24 }, (_, i) => {
    const week = i + 1;
    const base = week <= 8 ? linearWeek(week) : week <= 16 ? phase2Week(week) : phase3Week(week);
    base.runs = RUNS[week];
    return base;
  }),
};

export function getWeekData(weekNum) {
  return PROGRAM.weeks[weekNum - 1] || PROGRAM.weeks[0];
}

export function getTodaySession(weekNum) {
  const week = getWeekData(weekNum);
  const day = new Date().getDay();
  const dayMap = { 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat', 0: 'sun' };
  const key = dayMap[day];
  if (key === 'sun') return { type: 'rest', title: 'REST DAY', detail: 'Extended mobility + light walk only' };
  if (week.strength[key]) return { type: 'strength', ...week.strength[key] };
  if (week.runs[key]) return { type: 'run', title: `Run: ${week.runs[key].type}`, ...week.runs[key] };
  return { type: 'rest', title: 'REST DAY' };
}
