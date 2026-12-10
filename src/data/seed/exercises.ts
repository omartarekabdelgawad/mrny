import { EXERCISE_GRIPS } from '../../models/grips';
import type { MachineIconId } from '../../models/machineIcons';
import type { Equipment, Exercise, MuscleGroup } from '../../models/types';

type SeedRow = [
  name: string,
  muscleGroup: MuscleGroup,
  equipment: Equipment,
  iconId: MachineIconId,
  aliases?: string[],
];

const ROWS: SeedRow[] = [
  // Chest
  ['Bench Press', 'Chest', 'Barbell', 'bench-press', ['flat bench', 'barbell bench press', 'chest press barbell']],
  ['Incline Bench Press', 'Chest', 'Barbell', 'incline-bench', ['incline barbell press']],
  ['Decline Bench Press', 'Chest', 'Barbell', 'decline-bench', ['decline barbell press']],
  ['Incline DB Press', 'Chest', 'Dumbbell', 'adjustable-bench', ['incline dumbbell press']],
  ['DB Bench Press', 'Chest', 'Dumbbell', 'dumbbell', ['dumbbell bench press', 'flat dumbbell press']],
  ['DB Fly', 'Chest', 'Dumbbell', 'adjustable-bench', ['dumbbell fly', 'chest fly']],
  ['Chest Press Machine', 'Chest', 'Machine', 'chest-press', ['seated chest press']],
  ['Iso-Lateral Press', 'Chest', 'Plate-loaded', 'plate-loaded-press', ['hammer strength press', 'plate loaded chest press']],
  ['Pec Deck', 'Chest', 'Machine', 'pec-deck', ['pec fly', 'butterfly', 'machine fly']],
  ['Cable Crossover', 'Chest', 'Cable', 'cable-station', ['cable fly', 'chest fly']],
  ['Smith Bench Press', 'Chest', 'Machine', 'smith-machine', ['smith machine bench press']],
  ['Push-up', 'Chest', 'Bodyweight', 'bench-press', ['press up', 'pushup']],

  // Back
  ['Lat Pulldown', 'Back', 'Cable', 'lat-pulldown', ['wide grip pulldown', 'pull down']],
  ['Close-Grip Pulldown', 'Back', 'Cable', 'lat-pulldown', ['narrow pulldown', 'v bar pulldown']],
  ['Seated Cable Row', 'Back', 'Cable', 'seated-row', ['low row', 'cable row']],
  ['Pull-up', 'Back', 'Bodyweight', 'pull-up-station', ['pullup']],
  ['Chin-up', 'Back', 'Bodyweight', 'pull-up-station', ['chinup', 'underhand pull up']],
  ['Assisted Pull-up', 'Back', 'Machine', 'assisted-pull-up', ['gravitron']],
  ['Barbell Row', 'Back', 'Barbell', 'barbell', ['bent over row', 'pendlay row']],
  ['Dumbbell Row', 'Back', 'Dumbbell', 'dumbbell', ['one arm row', 'single arm db row']],
  ['T-Bar Row', 'Back', 'Plate-loaded', 't-bar-row', ['tbar row']],
  ['Chest-Supported Row', 'Back', 'Plate-loaded', 'plate-loaded-row', ['iso row', 'hammer strength row', 'machine row']],
  ['Straight-Arm Pulldown', 'Back', 'Cable', 'cable-station', ['lat pushdown', 'cable pullover']],
  ['Deadlift', 'Back', 'Barbell', 'barbell', ['conventional deadlift']],
  ['Trap Bar Deadlift', 'Back', 'Barbell', 'trap-bar', ['hex bar deadlift']],
  ['Back Extension', 'Back', 'Bodyweight', 'back-extension', ['hyperextension', 'lower back']],
  ['Meadows Row', 'Back', 'Barbell', 'landmine', ['landmine row']],

  // Shoulders
  ['Overhead Press', 'Shoulders', 'Barbell', 'squat-rack', ['military press', 'ohp', 'standing press']],
  ['Shoulder Press', 'Shoulders', 'Machine', 'shoulder-press', ['machine shoulder press']],
  ['DB Shoulder Press', 'Shoulders', 'Dumbbell', 'adjustable-bench', ['dumbbell shoulder press', 'seated dumbbell press']],
  ['Arnold Press', 'Shoulders', 'Dumbbell', 'dumbbell'],
  ['Lateral Raise', 'Shoulders', 'Dumbbell', 'dumbbell', ['side raise', 'lat raise']],
  ['Machine Lateral Raise', 'Shoulders', 'Machine', 'lateral-raise-machine', ['side raise machine']],
  ['Cable Lateral Raise', 'Shoulders', 'Cable', 'cable-station', ['cable side raise']],
  ['Front Raise', 'Shoulders', 'Dumbbell', 'dumbbell'],
  ['Rear Delt Fly', 'Shoulders', 'Machine', 'pec-deck', ['reverse pec deck', 'reverse fly']],
  ['Cable Rear Delt Fly', 'Shoulders', 'Cable', 'cable-station', ['cable reverse fly']],
  ['Face Pull', 'Shoulders', 'Cable', 'cable-station', ['rope face pull']],
  ['Upright Row', 'Shoulders', 'Barbell', 'ez-bar'],
  ['Cable Upright Row', 'Shoulders', 'Cable', 'cable-station'],
  ['Cable Shrug', 'Shoulders', 'Cable', 'cable-station', ['traps', 'shrugs']],
  ['Landmine Press', 'Shoulders', 'Barbell', 'landmine'],
  ['Dumbbell Shrug', 'Shoulders', 'Dumbbell', 'dumbbell', ['traps', 'shrugs']],

  // Biceps
  ['Barbell Curl', 'Biceps', 'Barbell', 'barbell', ['bicep curl', 'standing curl']],
  ['EZ-Bar Curl', 'Biceps', 'Barbell', 'ez-bar', ['bicep curl', 'ez curl']],
  ['Dumbbell Curl', 'Biceps', 'Dumbbell', 'dumbbell', ['bicep curl', 'db curl']],
  ['Hammer Curl', 'Biceps', 'Dumbbell', 'dumbbell', ['neutral grip curl']],
  ['Incline DB Curl', 'Biceps', 'Dumbbell', 'adjustable-bench', ['incline dumbbell curl']],
  ['Preacher Curl', 'Biceps', 'Barbell', 'preacher-curl', ['scott curl']],
  ['Bicep Curl Machine', 'Biceps', 'Machine', 'bicep-curl-machine', ['arm curl machine']],
  ['Cable Curl', 'Biceps', 'Cable', 'cable-station', ['cable bicep curl', 'rope curl']],

  // Triceps
  ['Tricep Pushdown', 'Triceps', 'Cable', 'cable-station', ['rope pushdown', 'triceps press down']],
  ['Overhead Cable Extension', 'Triceps', 'Cable', 'cable-station', ['overhead tricep extension']],
  ['Skull Crusher', 'Triceps', 'Barbell', 'ez-bar', ['lying tricep extension']],
  ['Close-Grip Bench Press', 'Triceps', 'Barbell', 'bench-press', ['narrow bench']],
  ['Dips', 'Triceps', 'Bodyweight', 'dip-station', ['parallel bar dips', 'chest dips']],
  ['Seated Dip Machine', 'Triceps', 'Machine', 'seated-dip', ['tricep dip machine']],
  ['Tricep Extension Machine', 'Triceps', 'Machine', 'tricep-extension-machine'],

  // Quads
  ['Back Squat', 'Quads', 'Barbell', 'squat-rack', ['squat', 'barbell squat']],
  ['Front Squat', 'Quads', 'Barbell', 'squat-rack'],
  ['Smith Squat', 'Quads', 'Machine', 'smith-machine', ['smith machine squat']],
  ['Leg Press', 'Quads', 'Machine', 'leg-press', ['45 degree leg press', 'sled']],
  ['Hack Squat', 'Quads', 'Plate-loaded', 'hack-squat'],
  ['Belt Squat', 'Quads', 'Plate-loaded', 'belt-squat'],
  ['Leg Extension', 'Quads', 'Machine', 'leg-extension', ['quad extension']],
  ['Goblet Squat', 'Quads', 'Kettlebell', 'kettlebell', ['kettlebell squat']],
  ['Walking Lunge', 'Quads', 'Dumbbell', 'dumbbell', ['lunges']],
  ['Bulgarian Split Squat', 'Quads', 'Dumbbell', 'adjustable-bench', ['rear foot elevated split squat']],

  // Hamstrings, glutes, calves
  ['Romanian Deadlift', 'Hamstrings', 'Barbell', 'barbell', ['rdl', 'stiff leg deadlift']],
  ['Cable RDL', 'Hamstrings', 'Cable', 'cable-station', ['cable romanian deadlift']],
  ['Lying Leg Curl', 'Hamstrings', 'Machine', 'leg-curl', ['hamstring curl']],
  ['Seated Leg Curl', 'Hamstrings', 'Machine', 'seated-leg-curl', ['hamstring curl']],
  ['Glute-Ham Raise', 'Hamstrings', 'Bodyweight', 'glute-ham-developer', ['ghd raise', 'nordic curl']],
  ['Hip Thrust', 'Glutes', 'Barbell', 'hip-thrust', ['glute bridge']],
  ['Glute Kickback', 'Glutes', 'Machine', 'glute-kickback', ['donkey kick']],
  ['Hip Abduction', 'Glutes', 'Machine', 'hip-abduction', ['abductor', 'outer thigh']],
  ['Hip Adduction', 'Glutes', 'Machine', 'hip-abduction', ['adductor', 'inner thigh']],
  ['Cable Kickback', 'Glutes', 'Cable', 'cable-station', ['glute kickback']],
  ['Cable Pull-Through', 'Glutes', 'Cable', 'cable-station', ['pull through']],
  ['Cable Hip Abduction', 'Glutes', 'Cable', 'cable-station', ['outer thigh']],
  ['Cable Hip Adduction', 'Glutes', 'Cable', 'cable-station', ['inner thigh']],
  ['Kettlebell Swing', 'Glutes', 'Kettlebell', 'kettlebell', ['kb swing']],
  ['Standing Calf Raise', 'Calves', 'Machine', 'calf-raise'],
  ['Seated Calf Raise', 'Calves', 'Plate-loaded', 'seated-calf-raise'],

  // Core
  ['Ab Crunch Machine', 'Core', 'Machine', 'ab-crunch', ['abs', 'machine crunch']],
  ['Cable Crunch', 'Core', 'Cable', 'cable-station', ['kneeling crunch', 'abs']],
  ['Woodchopper', 'Core', 'Cable', 'cable-station', ['cable wood chop']],
  ['Pallof Press', 'Core', 'Cable', 'cable-station', ['anti rotation press']],
  ['Decline Sit-up', 'Core', 'Bodyweight', 'sit-up-bench', ['situp', 'abs']],
  ['Hanging Leg Raise', 'Core', 'Bodyweight', 'pull-up-station', ['knee raise', 'abs']],
  ['Medicine Ball Slam', 'Core', 'Other', 'medicine-ball', ['ball slam']],

  // Cardio
  ['Treadmill', 'Cardio', 'Cardio', 'treadmill', ['running', 'walking']],
  ['Exercise Bike', 'Cardio', 'Cardio', 'bike', ['cycling', 'spinning']],
  ['Elliptical', 'Cardio', 'Cardio', 'elliptical', ['cross trainer']],
  ['Stair Climber', 'Cardio', 'Cardio', 'stair-climber', ['stairmaster']],
  ['Rowing Machine', 'Cardio', 'Cardio', 'rowing-machine', ['rower', 'erg']],
];

/** Stable ids ("seed-bench-press"), so awards and backups always find the same exercise. */
function seedId(name: string): string {
  return `seed-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export const SEED_EXERCISES: Exercise[] = ROWS.map(([name, muscleGroup, equipment, iconId, aliases = []]) => {
  const id = seedId(name);
  const grips = EXERCISE_GRIPS[id];
  return {
    id,
    name,
    muscleGroup,
    equipment,
    iconId,
    aliases,
    ...(grips && { gripIds: [...grips] }),
    isCustom: false,
    archived: false,
  };
});
