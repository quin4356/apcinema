using { apcinema as db } from '../db/schema';

service LeaderboardService @(path: '/leaderboard', requires: ['Manager', 'Cashier']) {
    @readonly entity MovieLeaderboard as projection on db.MovieLeaderboard;
}