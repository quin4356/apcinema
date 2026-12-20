using { apcinema as db } from '../db/schema';

service MovieService @(path: '/movies') {

    type UserInfo {
        id        : String;
        isManager : Boolean;
    }

    function me() returns UserInfo;

    entity Movies     as projection on db.Movies;
    entity Screenings as projection on db.Screenings;
    entity Reviews    as projection on db.Reviews;

    @readonly entity Halls      as projection on db.Halls;
    @readonly entity Customers  as projection on db.Customers;
    @readonly entity Genres     as projection on db.Genres;
    @readonly entity Languages  as projection on db.Languages;
    @readonly entity AgeRatings as projection on db.AgeRatings;
}