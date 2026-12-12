using { apcinema as db } from '../db/schema';

service MovieService @(path: '/movies', requires: ['Manager', 'Cashier']) {
    @restrict: [
        { grant: '*',    to: 'Manager' },
        { grant: 'READ', to: 'Cashier' }
    ]
    entity Movies     as projection on db.Movies;

    @restrict: [
        { grant: '*',                          to: 'Manager' },
        { grant: ['READ', 'UPDATE', 'DELETE'], to: 'Cashier' }
    ]
    entity Screenings as projection on db.Screenings;

    @restrict: [
        { grant: '*',                to: 'Manager' },
        { grant: ['READ', 'CREATE'], to: 'Cashier' }
    ]
    entity Reviews    as projection on db.Reviews;

    @readonly entity Halls      as projection on db.Halls;
    @readonly entity Customers  as projection on db.Customers;
    @readonly entity Genres     as projection on db.Genres;
    @readonly entity Languages  as projection on db.Languages;
    @readonly entity AgeRatings as projection on db.AgeRatings;
}