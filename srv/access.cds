// Who may do what: all rights in one place.
// Roles: Manager (everything) and Cashier (orders, no new movies or screenings).
using from './movie-service';
using from './order-service';
using from './planning-service';
using from './leaderboard-service';
using from './admin-service';

annotate MovieService with @(requires: ['Manager', 'Cashier']);
annotate OrderService with @(requires: ['Manager', 'Cashier']);
annotate PlanningService with @(requires: ['Manager', 'Cashier']);
annotate LeaderboardService with @(requires: ['Manager', 'Cashier']);
annotate AdminService with @(requires: 'Manager');

// Movies: only a Manager adds or changes them
annotate MovieService.Movies with @(restrict: [
    { grant: '*', to: 'Manager' },
    { grant: 'READ', to: 'Cashier' }
]);

// Screenings: a Cashier may move or delete them, but not create them
annotate MovieService.Screenings with @(restrict: [
    { grant: '*', to: 'Manager' },
    { grant: ['READ', 'UPDATE', 'DELETE'], to: 'Cashier' }
]);
annotate PlanningService.Screenings with @(restrict: [
    { grant: '*', to: 'Manager' },
    { grant: ['READ', 'UPDATE', 'DELETE'], to: 'Cashier' }
]);

// Reviews: a Cashier may add them, but not change or delete them
annotate MovieService.Reviews with @(restrict: [
    { grant: '*', to: 'Manager' },
    { grant: ['READ', 'CREATE'], to: 'Cashier' }
]);