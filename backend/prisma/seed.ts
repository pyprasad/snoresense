import { PrismaClient, ExerciseCategory, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Seed exercises
  console.log('Creating exercises...');

  const exercises = await Promise.all([
    // Tongue Strengthening
    prisma.exercise.create({
      data: {
        title: 'Tongue Push-Ups',
        description:
          'Strengthen your tongue muscles to reduce tongue-based snoring',
        category: 'TONGUE_STRENGTHENING' as ExerciseCategory,
        instructions: [
          'Press the entire tongue against the roof of your mouth',
          'Hold for 10 seconds',
          'Release and repeat 5 times',
          'Do this exercise 3 times per day',
        ],
        duration: 120,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['THROAT', 'MOUTH_BREATHING'],
      },
    }),

    prisma.exercise.create({
      data: {
        title: 'Tongue Slide',
        description: 'Improves tongue muscle tone and position',
        category: 'TONGUE_STRENGTHENING' as ExerciseCategory,
        instructions: [
          'Place the tip of your tongue behind your top front teeth',
          'Slide your tongue backward along the roof of your mouth',
          'Repeat 10 times',
          'Perform 2-3 sets daily',
        ],
        duration: 90,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['THROAT', 'MOUTH_BREATHING'],
      },
    }),

    // Soft Palate
    prisma.exercise.create({
      data: {
        title: 'Vowel Pronunciation',
        description: 'Strengthens soft palate muscles',
        category: 'SOFT_PALATE' as ExerciseCategory,
        instructions: [
          'Say "A-E-I-O-U" loudly and clearly',
          'Exaggerate each vowel sound',
          'Hold each sound for 3 seconds',
          'Repeat the sequence 10 times',
          'Do this 3 times daily',
        ],
        duration: 180,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['THROAT', 'NASAL'],
      },
    }),

    prisma.exercise.create({
      data: {
        title: 'Throat Gargle',
        description: 'Tones throat and soft palate muscles',
        category: 'SOFT_PALATE' as ExerciseCategory,
        instructions: [
          'Take a sip of water',
          'Tilt your head back and gargle for 30 seconds',
          'Repeat 3 times',
          'Perform twice daily',
        ],
        duration: 120,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['THROAT'],
      },
    }),

    // Jaw Posture
    prisma.exercise.create({
      data: {
        title: 'Jaw Resistance',
        description: 'Strengthens jaw muscles for better positioning',
        category: 'JAW_POSTURE' as ExerciseCategory,
        instructions: [
          'Place your thumb under your chin',
          'Gently apply upward pressure',
          'Try to open your mouth against the resistance',
          'Hold for 5 seconds',
          'Repeat 10 times',
        ],
        duration: 150,
        difficulty: 'INTERMEDIATE' as Difficulty,
        benefitsFor: ['MOUTH_BREATHING', 'THROAT'],
      },
    }),

    // Breathing Exercises
    prisma.exercise.create({
      data: {
        title: 'Diaphragmatic Breathing',
        description: 'Improves breathing patterns and reduces snoring',
        category: 'BREATHING' as ExerciseCategory,
        instructions: [
          'Lie on your back with knees bent',
          'Place one hand on your chest, one on your belly',
          'Breathe in deeply through your nose (belly should rise)',
          'Exhale slowly through pursed lips',
          'Repeat for 5 minutes',
        ],
        duration: 300,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['MOUTH_BREATHING', 'CONGESTION'],
      },
    }),

    prisma.exercise.create({
      data: {
        title: 'Nasal Breathing Practice',
        description: 'Trains your body to breathe through your nose',
        category: 'BREATHING' as ExerciseCategory,
        instructions: [
          'Sit comfortably with good posture',
          'Close your mouth and breathe only through your nose',
          'Focus on slow, deep breaths',
          'Continue for 5-10 minutes',
          'Practice twice daily',
        ],
        duration: 600,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['NASAL', 'MOUTH_BREATHING', 'CONGESTION'],
      },
    }),

    prisma.exercise.create({
      data: {
        title: 'Alternate Nostril Breathing',
        description: 'Clears nasal passages and improves breathing',
        category: 'NASAL' as ExerciseCategory,
        instructions: [
          'Sit in a comfortable position',
          'Close your right nostril with your thumb',
          'Inhale through your left nostril',
          'Close your left nostril, open right, and exhale',
          'Repeat for 5 minutes, alternating sides',
        ],
        duration: 300,
        difficulty: 'INTERMEDIATE' as Difficulty,
        benefitsFor: ['NASAL', 'CONGESTION'],
      },
    }),

    // Overall Fitness
    prisma.exercise.create({
      data: {
        title: 'Singing Practice',
        description: 'Tones throat muscles through controlled vocalization',
        category: 'OVERALL_FITNESS' as ExerciseCategory,
        instructions: [
          'Choose a song you enjoy',
          'Sing loudly and clearly for 20 minutes',
          'Focus on proper breathing and enunciation',
          'Do this daily for best results',
        ],
        duration: 1200,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['THROAT', 'NASAL', 'MOUTH_BREATHING'],
      },
    }),

    prisma.exercise.create({
      data: {
        title: 'Cheek Puff Exercise',
        description: 'Strengthens facial and throat muscles',
        category: 'OVERALL_FITNESS' as ExerciseCategory,
        instructions: [
          'Puff out your cheeks with air',
          'Move the air from one cheek to the other',
          'Do this 10 times',
          'Repeat 3 sets daily',
        ],
        duration: 120,
        difficulty: 'BEGINNER' as Difficulty,
        benefitsFor: ['THROAT', 'MOUTH_BREATHING'],
      },
    }),
  ]);

  console.log(`✓ Created ${exercises.length} exercises`);

  // Create exercise plans
  console.log('Creating exercise plans...');

  const beginnerPlan = await prisma.exercisePlan.create({
    data: {
      name: '7-Day Beginner Plan',
      description:
        'A gentle introduction to anti-snoring exercises for beginners',
      duration: 7,
      difficulty: 'BEGINNER' as Difficulty,
    },
  });

  // Add exercises to the 7-day plan
  await Promise.all([
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[0].id, // Tongue Push-Ups
        day: 1,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[5].id, // Diaphragmatic Breathing
        day: 1,
        order: 2,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[2].id, // Vowel Pronunciation
        day: 2,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[6].id, // Nasal Breathing
        day: 3,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[1].id, // Tongue Slide
        day: 4,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[9].id, // Cheek Puff
        day: 5,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[8].id, // Singing
        day: 6,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[0].id, // Tongue Push-Ups (review)
        day: 7,
        order: 1,
      },
    }),
    prisma.planExercise.create({
      data: {
        planId: beginnerPlan.id,
        exerciseId: exercises[2].id, // Vowel Pronunciation (review)
        day: 7,
        order: 2,
      },
    }),
  ]);

  const intermediatePlan = await prisma.exercisePlan.create({
    data: {
      name: '14-Day Intermediate Plan',
      description: 'More intensive exercises for consistent improvement',
      duration: 14,
      difficulty: 'INTERMEDIATE' as Difficulty,
    },
  });

  console.log(`✓ Created ${2} exercise plans`);

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
