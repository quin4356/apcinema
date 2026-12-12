using { apcinema as db } from '../db/schema';

service LeaderboardService @(path: '/leaderboard') {
    @readonly entity MovieLeaderboard as projection on db.MovieLeaderboard;
}