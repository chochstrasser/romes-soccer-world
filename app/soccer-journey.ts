// Append future seasons and clubs here; preserve the first team as part of Rome's story.
export type TeamChapter = {
  title: string;
  club: string;
  team: string;
  level: string;
  location: string;
  coach: string;
  status: string;
  detailsUrl: string;
  season?: string;
};

export const teamHistory: TeamChapter[] = [
  {
    title: 'First competitive team',
    club: 'Ballerz FC',
    team: 'Boys U9',
    level: 'District',
    location: 'Spanish Fork · Boys',
    coach: 'Jorge Chacon',
    status: 'Schedules, results & staff coming soon',
    detailsUrl: 'https://www.ballerzfc.org/teams',
  },
];
