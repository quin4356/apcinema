using { apcinema as db } from '../db/schema';

// Maintenance of the code lists. OrderStatus is not included: the code depends on Draft and Paid.
service AdminService @(path: '/admin') {
    @odata.draft.enabled
    entity Genres      as projection on db.Genres;

    @odata.draft.enabled
    entity Languages   as projection on db.Languages;

    @odata.draft.enabled
    entity AgeRatings  as projection on db.AgeRatings;

    @odata.draft.enabled
    entity TicketTypes as projection on db.TicketTypes;

    // A code needs a name, a ticket type also a price
    annotate Genres with { code @mandatory; name @mandatory };
    annotate Languages with { code @mandatory; name @mandatory };
    annotate AgeRatings with { code @mandatory; name @mandatory };
    annotate TicketTypes with {
        code     @mandatory;
        name     @mandatory;
        price    @mandatory  @assert.range: [0, 100];
        currency @mandatory;
    };
}