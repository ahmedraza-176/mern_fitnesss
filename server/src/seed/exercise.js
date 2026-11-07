const ex = (name, muscleGroup, equipment, difficulty, secondaryMuscles, instructions) => (
  { name, muscleGroup, equipment, difficulty, secondaryMuscles, instructions, ownerId: null, isCustom: false }
);

module.exports = [
  ex('Barbell bench press', 'Chest', 'Barbell', 'intermediate', ['Shoulders', 'Arms'], [
    'Lie on a flat bench with your eyes under the bar and feet flat on the floor.',
    'Grip the bar slightly wider than shoulder width, unrack it and lower it to your mid-chest with control.',
    'Press the bar straight up until your arms are extended, keeping your shoulder blades pinched together.',
    'Use a spotter or safety bars when training heavy.'
  ]),
  ex('Dumbbell bench press', 'Chest', 'Dumbbell', 'beginner', ['Shoulders', 'Arms'], [
    'Sit on a bench with a dumbbell on each thigh, then lie back and bring the weights to chest level.',
    'Press both dumbbells up until your arms are straight, palms facing forward.',
    'Lower slowly until your elbows are slightly below the bench line, then repeat.'
  ]),
  ex('Push-up', 'Chest', 'Bodyweight', 'beginner', ['Shoulders', 'Arms', 'Core'], [
    'Start in a high plank with hands slightly wider than your shoulders.',
    'Keep your body in a straight line and lower your chest toward the floor.',
    'Push the floor away until your arms are straight. Make it easier by raising your hands on a bench.'
  ]),
  ex('Incline dumbbell press', 'Chest', 'Dumbbell', 'intermediate', ['Shoulders', 'Arms'], [
    'Set a bench to a 30 degree incline and sit back with a dumbbell in each hand at shoulder height.',
    'Press the weights up and slightly together over your upper chest.',
    'Lower with control until you feel a stretch across your chest.'
  ]),
  ex('Dumbbell chest fly', 'Chest', 'Dumbbell', 'intermediate', ['Shoulders'], [
    'Lie on a flat bench holding dumbbells above your chest with a slight bend in your elbows.',
    'Open your arms out to the sides in a wide arc until you feel a stretch in your chest.',
    'Squeeze your chest to bring the weights back together over your chest.'
  ]),
  ex('Cable crossover', 'Chest', 'Cable', 'intermediate', ['Shoulders'], [
    'Set both pulleys high and stand in the middle with a handle in each hand, one foot forward.',
    'With a slight bend in your elbows, sweep your hands down and together in front of your hips.',
    'Return slowly to the start, keeping tension on your chest.'
  ]),
  ex('Machine chest press', 'Chest', 'Machine', 'beginner', ['Shoulders', 'Arms'], [
    'Adjust the seat so the handles are level with your mid-chest.',
    'Press the handles forward until your arms are almost straight.',
    'Return slowly without letting the weight stack touch down.'
  ]),

  ex('Deadlift', 'Back', 'Barbell', 'advanced', ['Legs', 'Core'], [
    'Stand with your feet hip-width apart and the bar over your mid-foot.',
    'Hinge at the hips, grip the bar just outside your legs, flatten your back and brace your core.',
    'Drive through your feet and stand up tall, keeping the bar close to your legs.',
    'Lower the bar by pushing your hips back first. Start light and learn the form before adding weight.'
  ]),
  ex('Pull-up', 'Back', 'Bodyweight', 'advanced', ['Arms', 'Core'], [
    'Hang from a bar with an overhand grip slightly wider than your shoulders.',
    'Pull your chest toward the bar by driving your elbows down and back.',
    'Lower yourself fully under control. Use a resistance band or an assisted machine if you are a beginner.'
  ]),
  ex('Lat pulldown', 'Back', 'Cable', 'beginner', ['Arms'], [
    'Sit at the machine with your thighs secured under the pads and hold the bar with a wide grip.',
    'Pull the bar down to your upper chest while leaning back slightly.',
    'Let the bar rise slowly until your arms are fully stretched.'
  ]),
  ex('Barbell row', 'Back', 'Barbell', 'intermediate', ['Arms', 'Core'], [
    'Hold the bar and hinge forward at the hips until your torso is nearly parallel to the floor.',
    'Pull the bar to your lower ribs, squeezing your shoulder blades together.',
    'Lower the bar with control while keeping your back flat.'
  ]),
  ex('Dumbbell row', 'Back', 'Dumbbell', 'beginner', ['Arms'], [
    'Place one hand and knee on a bench with your back flat, a dumbbell in the other hand.',
    'Pull the dumbbell toward your hip, keeping your elbow close to your body.',
    'Lower slowly, then switch sides after finishing your reps.'
  ]),
  ex('Seated cable row', 'Back', 'Cable', 'beginner', ['Arms'], [
    'Sit with your feet on the plates and knees slightly bent, holding the handle with arms extended.',
    'Pull the handle to your stomach while keeping your chest tall.',
    'Squeeze your shoulder blades, then return slowly.'
  ]),
  ex('Superman hold', 'Back', 'Bodyweight', 'beginner', ['Core'], [
    'Lie face down with your arms stretched out in front of you.',
    'Lift your arms, chest and legs a few centimetres off the floor at the same time.',
    'Hold for 2 to 3 seconds, then lower and repeat.'
  ]),

  ex('Overhead press', 'Shoulders', 'Barbell', 'intermediate', ['Arms', 'Core'], [
    'Hold the bar at collarbone height with your hands just outside your shoulders.',
    'Squeeze your glutes and brace your core, then press the bar straight overhead.',
    'Lock out with your head slightly forward of the bar, then lower it back to your collarbone.'
  ]),
  ex('Dumbbell shoulder press', 'Shoulders', 'Dumbbell', 'beginner', ['Arms'], [
    'Sit or stand with a dumbbell in each hand at shoulder height, palms facing forward.',
    'Press the weights overhead until your arms are straight.',
    'Lower slowly back to shoulder level.'
  ]),
  ex('Lateral raise', 'Shoulders', 'Dumbbell', 'beginner', [], [
    'Stand holding light dumbbells at your sides with a slight bend in your elbows.',
    'Raise your arms out to the sides until they reach shoulder height.',
    'Lower slowly. Use a light weight and avoid swinging.'
  ]),
  ex('Face pull', 'Shoulders', 'Cable', 'beginner', ['Back'], [
    'Set a rope attachment at upper-chest height and step back with your arms extended.',
    'Pull the rope toward your face, flaring your elbows out and squeezing your rear shoulders.',
    'Return with control. Great for posture and shoulder health.'
  ]),
  ex('Rear delt fly', 'Shoulders', 'Dumbbell', 'beginner', ['Back'], [
    'Hinge forward at the hips with light dumbbells hanging below your chest.',
    'Raise your arms out to the sides with a slight elbow bend until they reach shoulder height.',
    'Lower slowly and repeat.'
  ]),

  ex('Barbell curl', 'Arms', 'Barbell', 'beginner', [], [
    'Stand holding the bar with an underhand shoulder-width grip.',
    'Curl the bar up by bending your elbows, keeping them next to your ribs.',
    'Lower slowly and avoid swinging your body.'
  ]),
  ex('Hammer curl', 'Arms', 'Dumbbell', 'beginner', [], [
    'Hold dumbbells at your sides with your palms facing each other.',
    'Curl both weights up without rotating your wrists.',
    'Lower with control.'
  ]),
  ex('Triceps pushdown', 'Arms', 'Cable', 'beginner', [], [
    'Stand at a high pulley with an overhand grip on the bar or rope and your elbows tucked at your sides.',
    'Push the handle down until your arms are fully straight.',
    'Let it rise slowly without moving your elbows.'
  ]),
  ex('Overhead triceps extension', 'Arms', 'Dumbbell', 'beginner', [], [
    'Hold one dumbbell with both hands overhead.',
    'Bend your elbows to lower the weight behind your head.',
    'Extend your arms back up, keeping your elbows pointing forward.'
  ]),
  ex('Bench dips', 'Arms', 'Bodyweight', 'beginner', ['Chest', 'Shoulders'], [
    'Sit on the edge of a bench with your hands beside your hips, then slide your hips off the bench.',
    'Lower your body by bending your elbows to about 90 degrees.',
    'Press back up until your arms are straight.'
  ]),

  ex('Back squat', 'Legs', 'Barbell', 'intermediate', ['Core', 'Back'], [
    'Rest the bar on your upper back, feet shoulder-width apart, toes slightly out.',
    'Brace your core, push your hips back and bend your knees to lower until your thighs are at least parallel to the floor.',
    'Drive through your whole foot to stand up. Keep your chest tall and your knees tracking over your toes.'
  ]),
  ex('Goblet squat', 'Legs', 'Dumbbell', 'beginner', ['Core'], [
    'Hold a dumbbell vertically against your chest with both hands.',
    'Squat down between your knees while keeping your chest upright.',
    'Stand back up by pushing through your heels.'
  ]),
  ex('Bodyweight squat', 'Legs', 'Bodyweight', 'beginner', ['Core'], [
    'Stand with your feet shoulder-width apart and arms in front of you.',
    'Sit your hips back and down as if sitting into a chair.',
    'Stand back up, squeezing your glutes at the top.'
  ]),
  ex('Romanian deadlift', 'Legs', 'Barbell', 'intermediate', ['Back'], [
    'Stand holding the bar at hip height with a slight bend in your knees.',
    'Push your hips back and slide the bar down your thighs until you feel a stretch in your hamstrings.',
    'Squeeze your glutes to return to standing, keeping your back flat.'
  ]),
  ex('Leg press', 'Legs', 'Machine', 'beginner', [], [
    'Sit in the machine with your feet shoulder-width apart on the platform.',
    'Lower the platform until your knees are at about 90 degrees without lifting your hips.',
    'Press back up without locking your knees.'
  ]),
  ex('Walking lunge', 'Legs', 'Bodyweight', 'beginner', ['Core'], [
    'Step forward with one leg and lower until both knees are bent at about 90 degrees.',
    'Push through your front foot and step the back leg forward into the next lunge.',
    'Hold dumbbells at your sides for extra challenge.'
  ]),
  ex('Bulgarian split squat', 'Legs', 'Dumbbell', 'intermediate', ['Core'], [
    'Stand a step in front of a bench and rest the top of one foot on it behind you.',
    'Lower your hips straight down until your front thigh is parallel to the floor.',
    'Drive through your front heel to stand. Complete all reps, then switch legs.'
  ]),
  ex('Hip thrust', 'Legs', 'Barbell', 'intermediate', ['Core'], [
    'Sit with your upper back against a bench and the bar over your hips.',
    'Drive your hips up until your body forms a straight line from shoulders to knees.',
    'Squeeze your glutes at the top, then lower slowly.'
  ]),
  ex('Glute bridge', 'Legs', 'Bodyweight', 'beginner', ['Core'], [
    'Lie on your back with your knees bent and feet flat on the floor.',
    'Push through your heels and lift your hips until your body forms a straight line.',
    'Squeeze your glutes for a second, then lower.'
  ]),
  ex('Leg curl', 'Legs', 'Machine', 'beginner', [], [
    'Adjust the machine so the pad rests just above your heels.',
    'Curl your legs toward your glutes.',
    'Return slowly without letting the weights crash down.'
  ]),
  ex('Leg extension', 'Legs', 'Machine', 'beginner', [], [
    'Sit with the pad just above your ankles and your knees lined up with the machine pivot.',
    'Straighten your legs until they are almost locked out.',
    'Lower slowly.'
  ]),
  ex('Standing calf raise', 'Legs', 'Bodyweight', 'beginner', [], [
    'Stand on the edge of a step with your heels hanging off.',
    'Rise onto your toes as high as you can.',
    'Lower your heels below the step for a full stretch and repeat.'
  ]),

  ex('Plank', 'Core', 'Bodyweight', 'beginner', ['Shoulders'], [
    'Rest on your forearms and toes with your elbows under your shoulders.',
    'Keep your body in one straight line and squeeze your abs and glutes.',
    'Hold for the planned time without letting your hips sag.'
  ]),
  ex('Crunch', 'Core', 'Bodyweight', 'beginner', [], [
    'Lie on your back with your knees bent and your hands by your head.',
    'Lift your shoulders off the floor by contracting your abs.',
    'Lower slowly without pulling on your neck.'
  ]),
  ex('Hanging leg raise', 'Core', 'Bodyweight', 'advanced', ['Arms'], [
    'Hang from a pull-up bar with your arms straight.',
    'Raise your legs together until they are at hip height or higher.',
    'Lower with control and avoid swinging.'
  ]),
  ex('Russian twist', 'Core', 'Bodyweight', 'intermediate', [], [
    'Sit with your knees bent and lean back slightly, feet off the floor if you can.',
    'Rotate your torso to tap your hands on one side, then the other.',
    'Hold a weight to make it harder.'
  ]),
  ex('Dead bug', 'Core', 'Bodyweight', 'beginner', [], [
    'Lie on your back with your arms pointing to the ceiling and your knees bent at 90 degrees.',
    'Slowly lower the opposite arm and leg toward the floor while keeping your lower back pressed down.',
    'Return and alternate sides.'
  ]),
  ex('Mountain climber', 'Core', 'Bodyweight', 'intermediate', ['Cardio', 'Shoulders'], [
    'Start in a high plank position.',
    'Drive one knee toward your chest, then quickly switch legs.',
    'Keep your hips low and move at a steady, controlled pace.'
  ]),

  ex('Running', 'Cardio', 'Bodyweight', 'beginner', ['Legs'], [
    'Start with a 5 minute brisk walk to warm up.',
    'Run at a pace where you can still speak in short sentences.',
    'Finish with 5 minutes of walking and gentle stretching.'
  ]),
  ex('Brisk walking', 'Cardio', 'Bodyweight', 'beginner', ['Legs'], [
    'Walk at a pace that raises your heart rate but still allows a conversation.',
    'Keep your posture tall and swing your arms naturally.',
    'Aim for 20 to 45 minutes.'
  ]),
  ex('Cycling', 'Cardio', 'Cardio machine', 'beginner', ['Legs'], [
    'Adjust the seat so your knee is slightly bent at the bottom of the pedal stroke.',
    'Warm up at an easy pace for 5 minutes.',
    'Hold a steady effort, or alternate hard and easy intervals.'
  ]),
  ex('Rowing machine', 'Cardio', 'Cardio machine', 'intermediate', ['Back', 'Legs', 'Core'], [
    'Strap your feet in and grip the handle with your arms straight.',
    'Drive with your legs first, then lean back slightly and pull the handle to your lower ribs.',
    'Reverse the order to return: arms, torso, then knees.'
  ]),
  ex('Jump rope', 'Cardio', 'Other', 'beginner', ['Legs', 'Shoulders'], [
    'Hold the handles at hip height with your elbows close to your sides.',
    'Turn the rope with your wrists and jump just high enough to clear it.',
    'Land softly on the balls of your feet.'
  ]),
  ex('Swimming', 'Cardio', 'Other', 'intermediate', ['Back', 'Shoulders', 'Legs'], [
    'Warm up with a few easy laps.',
    'Keep a steady rhythm and breathe regularly.',
    'Cool down with relaxed laps.'
  ]),

  ex('Burpee', 'Full body', 'Bodyweight', 'intermediate', ['Chest', 'Legs', 'Cardio'], [
    'From standing, squat down and place your hands on the floor.',
    'Jump your feet back into a plank and perform one push-up (optional).',
    'Jump your feet back in and explode upward into a jump.'
  ]),
  ex('Kettlebell swing', 'Full body', 'Kettlebell', 'intermediate', ['Legs', 'Back', 'Core'], [
    'Stand with your feet wider than your shoulders and the kettlebell on the floor in front of you.',
    'Hinge at the hips, hike the bell back between your legs, then snap your hips forward to swing it to chest height.',
    'Let it fall back and hinge again. The power comes from your hips, not your arms.'
  ]),
  ex('Thruster', 'Full body', 'Dumbbell', 'intermediate', ['Legs', 'Shoulders'], [
    'Hold dumbbells at shoulder height and squat down.',
    'Drive up out of the squat and press the weights overhead in one smooth motion.',
    'Lower the weights to your shoulders as you squat again.'
  ]),

  ex('Cat-cow stretch', 'Mobility', 'Bodyweight', 'beginner', ['Back', 'Core'], [
    'Start on your hands and knees.',
    'Inhale, drop your belly and lift your chest and tailbone (cow).',
    'Exhale, round your spine toward the ceiling (cat). Move slowly with your breath.'
  ]),
  ex('Hip flexor stretch', 'Mobility', 'Bodyweight', 'beginner', ['Legs'], [
    'Kneel on one knee with the other foot flat in front of you.',
    'Tuck your pelvis under and gently shift your weight forward.',
    'Hold for 30 seconds, then switch sides.'
  ]),
  ex('Downward-facing dog', 'Mobility', 'Bodyweight', 'beginner', ['Shoulders', 'Legs'], [
    'From hands and knees, lift your hips up and back into an upside-down V.',
    'Press your hands into the floor and lengthen your spine.',
    'Pedal your feet gently to stretch your calves and hamstrings.'
  ]),
  ex('World\'s greatest stretch', 'Mobility', 'Bodyweight', 'beginner', ['Legs', 'Back'], [
    'Step into a deep lunge and place both hands inside your front foot.',
    'Rotate your torso and raise the inside arm toward the ceiling.',
    'Hold briefly, return, then switch sides.'
  ]),
  ex('Child\'s pose', 'Mobility', 'Bodyweight', 'beginner', ['Back'], [
    'Kneel and sit your hips back toward your heels.',
    'Reach your arms forward and rest your forehead on the floor.',
    'Breathe slowly for 30 to 60 seconds.'
  ])
];
