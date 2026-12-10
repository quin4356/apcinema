namespace apcinema;

using {
    cuid,
    managed,
    Currency,
    Country,
    sap.common.CodeList
} from '@sap/cds/common';
using from '@sap/cds-common-content';

entity Genres : CodeList {
    key code : String(20);
}

entity Languages : CodeList {
    key code : String(5);
}

entity AgeRatings : CodeList {
    key code : String(10);
}

entity TicketTypes : CodeList {
    key code     : String(20);
        price    : Decimal(9, 2);
        currency : Currency;
}

entity OrderStatus : CodeList {
    key code        : String(10);
        criticality : Integer;
}

entity Halls : cuid, managed {
    name       : String(50) @mandatory;
    capacity   : Integer    @mandatory  @assert.range: [1, 500];
    screenings : Association to many Screenings on screenings.hall = $self;
}


entity Products : cuid, managed {
    name     : String(100)  @mandatory;
    price    : Decimal(9, 2) @mandatory;
    currency : Currency;
}

entity Customers : cuid, managed {
    firstName : String(80)  @mandatory;
    lastName  : String(80)  @mandatory;
    email     : String(255);
    reviews   : Association to many Reviews on reviews.customer = $self;
}

entity Movies : cuid, managed {
    title      : String(150) @mandatory;
    genre      : Association to Genres     @mandatory  @assert.target;
    language   : Association to Languages  @mandatory  @assert.target;
    country    : Country;
    duration   : Integer     @mandatory  @assert.range: [1, 600];
    ageRating  : Association to AgeRatings @mandatory  @assert.target;
    synopsis   : String(2000);
    screenings : Composition of many Screenings on screenings.movie = $self;
    reviews    : Composition of many Reviews on reviews.movie = $self;
}

entity Screenings : cuid, managed {
    movie   : Association to Movies;
    hall    : Association to Halls @mandatory  @assert.target;
    startAt : DateTime @mandatory;
    endAt   : DateTime @readonly;
}

entity Reviews : cuid, managed {
    movie    : Association to Movies;
    customer : Association to Customers @mandatory  @assert.target;
    rating   : Integer @mandatory  @assert.range: [1, 5];
    comment  : String(1000);
}