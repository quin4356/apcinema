using { apcinema as db } from '../db/schema';

service PlanningService @(path: '/planning', requires: ['Manager', 'Cashier']) {
    @restrict: [
        { grant: '*',                          to: 'Manager' },
        { grant: ['READ', 'UPDATE', 'DELETE'], to: 'Cashier' }
    ]
    entity Screenings as projection on db.Screenings;

    @readonly entity Halls  as projection on db.Halls;
    @readonly entity Movies as projection on db.Movies;

    @readonly @cds.redirection.target: false
    entity ScreeningSeats as projection on db.ScreeningSeats;
}