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