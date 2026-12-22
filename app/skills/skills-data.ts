export type SkillCategory = 'Ball control' | 'Passing' | 'Shooting' | 'Skill moves';
export type SkillLevel = 'Foundation' | 'Intermediate' | 'Advanced';
export type Skill = {
  id: string;
  title: string;
  category: SkillCategory;
  level: SkillLevel;
  summary: string;
  steps: string[];
  drill: string;
  tip: string;
  demoAlt: string;
  video: { id: string; title: string; creator: string };
  coachOnly?: boolean;
};

export const categories: readonly SkillCategory[] = ['Ball control', 'Passing', 'Shooting', 'Skill moves'];

export const skills: readonly Skill[] = [
  {
    id: 'first-touch', title: 'First touch', category: 'Ball control', level: 'Foundation',
    summary: 'Bring a moving ball under control and put it where you want to go next.',
    steps: ['Look up before the ball arrives and spot open space.', 'Receive with the inside of your foot, relaxing it as the ball arrives.', 'Guide the ball into space with your first touch, then look up again.'],
    drill: 'Pass against a wall or receive from a partner. Take one touch to the left, then pass back. Repeat to the right. Try 10 each way.',
    tip: 'Make your first touch set up your next pass, dribble, or shot.',
    demoAlt: 'Overhead pitch diagram of a pass arriving from the left, then a receiving player guiding the ball diagonally into open space.',
    video: {id:'gmN_Jjyb2rs', title:'4 drills to improve your first touch', creator:'Unisport'},
  },
  {
    id: 'dribbling', title: 'Close ball control', category: 'Ball control', level: 'Foundation',
    summary: 'Keep the ball close while changing direction and speed.',
    steps: ['Bend your knees and stay light on your feet.', 'Use the inside and outside of both feet for small touches.', 'Look up between touches, change direction, and accelerate into space.'],
    drill: 'Place five cones or markers in a line. Weave through them slowly using both feet. Repeat three times, then increase your speed.',
    tip: 'Control first, speed second. Keep the ball within a step.',
    demoAlt: 'Overhead view of a gold player weaving the ball around five orange cones with successive left and right turns.',
    video: {id:'8YXsMK-_NGw', title:'10 ball mastery exercises', creator:'7mlc'},
  },
  {
    id: 'passing', title: 'Inside-foot pass', category: 'Passing', level: 'Foundation',
    summary: 'Play a clean, accurate ground pass to a teammate.',
    steps: ['Look at your target and plant your non-kicking foot beside the ball.', 'Open your kicking foot so its inside surface faces the ball.', 'Strike through the middle of the ball and follow through toward your teammate.'],
    drill: 'Set two markers as a small gate. Pass through the gate to a partner or wall. Aim for 10 accurate passes with each foot.',
    tip: 'Use a firm, controlled ankle and keep the pass on the ground.',
    demoAlt: 'Overhead diagram of two teammates with a marked passing gate between them, showing the ball rolling directly through the gate.',
    video: {id:'i-ceO50Bn8o', title:'Passing with the inside of your foot', creator:'Understand Soccer'},
  },
  {
    id: 'give-and-go', title: 'Give-and-go (one-two)', category: 'Passing', level: 'Intermediate',
    summary: 'Pass, move around a defender, and receive a return pass in space.',
    steps: ['Find an open teammate and play a short pass.', 'Immediately run past the defender into an open lane.', 'Your teammate returns the ball in front of your run so you can keep moving.'],
    drill: 'Use a cone as the defender and a partner as the wall passer. Complete five one-twos around each side of the cone.',
    tip: 'The return pass should meet your run, not your old position.',
    demoAlt: 'Tactical pitch animation showing Player A pass to Player B, run around a stationary defender, and receive B’s return pass.',
    video: {id:'L7gfjaX2ve0', title:'How to do a wall pass', creator:'Online Soccer Academy'},
  },
  {
    id: 'laces-shot', title: 'Laces shot', category: 'Shooting', level: 'Foundation',
    summary: 'Strike a stationary or rolling ball cleanly toward goal.',
    steps: ['Choose a target, approach at a comfortable angle, and plant beside the ball.', 'Keep your ankle firm and use the laces area to strike through the middle.', 'Keep your body balanced and follow through in the direction of your shot.'],
    drill: 'Set a small target in a goal. Take five controlled shots with each foot from a comfortable distance. Move back when accuracy improves.',
    tip: 'Aim before adding power. Never shoot toward people outside the drill.',
    demoAlt: 'Overhead goal diagram with a gold shooter, a straight ball trajectory, and a marked far-corner target.',
    video: {id:'N2iR5LtvqoQ', title:'Learn to shoot with power in 5 steps', creator:'Unisport'},
  },
  {
    id: 'curve-shot', title: 'Curve shot', category: 'Shooting', level: 'Intermediate',
    summary: 'Add sidespin so the ball bends around an obstacle toward goal.',
    steps: ['Approach the ball from an angle rather than straight on.', 'Use the inside of your foot to brush across the side of the ball.', 'Follow through across your body and watch how the ball bends.'],
    drill: 'Place a cone well away from the goal as an obstacle. From close range, gently bend the ball around it toward a target. Practice both feet.',
    tip: 'Start with gentle, controlled spin. A powerful shot is not needed to learn the curve.',
    demoAlt: 'Top-down free-kick animation showing the ball bending around a line of defender markers before reaching the far corner of the goal.',
    video: {id:'vR2Grj1f0VE', title:'How to bend a free kick', creator:'Unisport'},
  },
  {
    id: 'stepover', title: 'Stepover', category: 'Skill moves', level: 'Intermediate',
    summary: 'Use a quick fake to make a defender react, then exit in the opposite direction.',
    steps: ['Slow down with the ball just in front of you.', 'Sweep one foot around the front of the ball without touching it and lean toward the fake.', 'Push the ball away with the outside of the other foot and accelerate.'],
    drill: 'Practice the motion without a defender, then use a cone as a defender. Repeat five times per side.',
    tip: 'Make the body fake convincing, then use a quick change of pace.',
    demoAlt: 'Close-up overhead illustration of a foot circling the ball before the player exits in the opposite direction.',
    video: {id:'y1UJrlWu7J8', title:'Stepover beginner tutorial', creator:'Unisport'},
  },
  {
    id: 'rainbow-flick', title: 'Rainbow flick', category: 'Skill moves', level: 'Advanced',
    summary: 'Lift the ball from behind you and over your body into space.',
    steps: ['Stand still and place the ball between your feet.', 'Try a gentle roll up the back of your standing foot, then lift it forward with that heel.', 'Let the ball drop into free space and regain control.'],
    drill: 'On an empty, flat practice area, learn the small roll-and-lift with a coach or parent nearby. Start without trying to flick over a person.',
    tip: 'Keep this a controlled skill drill, not a move to attempt near another player’s head.',
    demoAlt: 'Side-view animation tracing the ball from behind an upright player in an arc over the player into open space.',
    video: {id:'aQtcAwE4xHA', title:'Learn the rainbow flick', creator:'Unisport'},
  },
  {
    id: 'bicycle-kick', title: 'Flip kick / bicycle kick', category: 'Shooting', level: 'Advanced', coachOnly: true,
    summary: 'An overhead volley made when the ball is behind or above the player. A spectacular but advanced technique.',
    steps: ['Build ball control, balance, and ordinary volleys first.', 'Watch a coach demonstrate how an overhead kick contacts the ball and how to land safely.', 'Ask your coach when you are ready for a supervised progression; do not attempt an airborne flip on your own.'],
    drill: 'For now, practice gentle standing volleys from a low underhand toss with a coach or parent. Keep everyone clear of your kicking leg.',
    tip: 'Coach supervision is essential. Avoid hard surfaces and nearby players. Under IFAB Law 12, an overhead kick is only legal if it does not endanger an opponent.',
    demoAlt: 'Conceptual side-view diagram of the ball traveling overhead toward a goal after contact; the illustration does not teach the jump or landing.',
    video: {id:'dwccSyeGn9s', title:'Bicycle kick coach demonstration', creator:'Unisport'},
  },
];
