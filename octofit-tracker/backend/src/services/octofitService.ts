import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (
    typeof input !== 'object'
    || input === null
    || Array.isArray(input)
    || !('userId' in input)
    || !('teamId' in input)
    || !('type' in input)
    || !('minutes' in input)
  ) {
    throw Object.assign(new Error('Activity requires userId, teamId, type, and minutes'), { status: 400 });
  }
  if (
    typeof input.userId !== 'string'
    || !/^[\da-f]{24}$/i.test(input.userId)
    || typeof input.teamId !== 'string'
    || !/^[\da-f]{24}$/i.test(input.teamId)
  ) {
    throw Object.assign(new Error('Activity userId and teamId must be valid ObjectIds'), { status: 400 });
  }
  const [user, team] = await Promise.all([
    User.exists({ _id: input.userId }),
    Team.exists({ _id: input.teamId }),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity user or team was not found'), { status: 404 });
  }
  if (
    typeof input.type !== 'string'
    || input.type.trim() === ''
    || typeof input.minutes !== 'number'
    || !Number.isFinite(input.minutes)
    || input.minutes <= 0
  ) {
    throw Object.assign(new Error('Activity type and positive minutes are required'), { status: 400 });
  }
  return Activity.create({
    user: input.userId,
    team: input.teamId,
    type: input.type,
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (
    typeof input !== 'object'
    || input === null
    || Array.isArray(input)
    || !('name' in input)
    || typeof input.name !== 'string'
    || input.name.trim() === ''
  ) {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }
  if (
    !('mascot' in input)
    || typeof input.mascot !== 'string'
    || input.mascot.trim() === ''
  ) {
    throw Object.assign(new Error('Team mascot is required'), { status: 400 });
  }
  const members = 'members' in input ? input.members : [];
  if (
    !Array.isArray(members)
    || !members.every((member: unknown) => typeof member === 'string' && /^[\da-f]{24}$/i.test(member))
  ) {
    throw Object.assign(new Error('Team members must be valid User ObjectIds'), { status: 400 });
  }
  return Team.create({ name: input.name, mascot: input.mascot, members });
}

export async function getLeaderboard() {
  const teams = await Team.aggregate<{ teamName: string; totalPoints: number }>([
    {
      $lookup: {
        from: Activity.collection.name,
        localField: '_id',
        foreignField: 'team',
        as: 'activities',
      },
    },
    {
      $project: {
        teamName: '$name',
        totalPoints: { $sum: '$activities.points' },
      },
    },
    { $sort: { totalPoints: -1, teamName: 1 } },
  ]);
  return teams.map(({ teamName, totalPoints }, index) => ({
    teamName,
    totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus = recentActivity?.type.toLowerCase() === 'run'
    ? 'endurance'
    : recentActivity?.type.toLowerCase();
  const focus = activityFocus || user.fitnessGoal;
  let workouts = await Workout.find({ focus }).lean();
  if (workouts.length === 0 && focus !== user.fitnessGoal) {
    workouts = await Workout.find({ focus: user.fitnessGoal }).lean();
  }

  const reason = recentActivity
    ? `Recommended based on your recent ${recentActivity.type} activity and ${user.fitnessGoal} goal.`
    : `Recommended to support your ${user.fitnessGoal} goal.`;
  return workouts.map((workout) => ({ ...workout, reason }));
}

export { User };
