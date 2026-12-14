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
    orders    : Association to many Orders on orders.customer = $self;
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
    ratings    : Association to MovieRatings on ratings.ID = $self.ID;
    avgRating  : Decimal(3, 2) = ratings.avgRating;
}
entity Screenings : cuid, managed {
    movie   : Association to Movies;
    hall    : Association to Halls @mandatory  @assert.target;
    startAt : DateTime @mandatory;
    endAt   : DateTime @readonly;
    orders  : Association to many Orders on orders.screening = $self;
    seats   : Association to ScreeningSeats on seats.ID = $self.ID;
}

entity Reviews : cuid, managed {
    movie    : Association to Movies;
    customer : Association to Customers @mandatory  @assert.target;
    rating   : Integer @mandatory  @assert.range: [1, 5];
    comment  : String(1000);
}

entity Orders : cuid, managed {
    orderDate : DateTime @cds.on.insert: $now  @readonly;
    customer  : Association to Customers  @mandatory  @assert.target;
    screening : Association to Screenings @mandatory  @assert.target;
    status    : Association to OrderStatus default 'DRAFT'  @readonly;
    total     : Decimal(9, 2) @readonly;
    currency  : Currency;
    items     : Composition of many OrderItems on items.order = $self;
}

entity OrderItems : cuid {
    order      : Association to Orders;
    ticketType : Association to TicketTypes @assert.target;
    product    : Association to Products    @assert.target;
    quantity   : Integer @mandatory  @assert.range: [1, 500];
    unitPrice  : Decimal(9, 2) @readonly;
    subtotal   : Decimal(9, 2) = quantity * unitPrice;
}


entity ScreeningSeats as
    select from Screenings
    left join Orders
        on Orders.screening.ID = Screenings.ID
    left join OrderItems
        on  OrderItems.order.ID = Orders.ID
        and OrderItems.ticketType.code is not null
    {
        key Screenings.ID,
            Screenings.hall.capacity                                   as capacity    : Integer,
            coalesce(sum(OrderItems.quantity), 0)                      as soldTickets : Integer,
            Screenings.hall.capacity - coalesce(sum(OrderItems.quantity), 0) as freeSeats   : Integer
    }
    group by
        Screenings.ID,
        Screenings.hall.capacity;

entity MovieRatings as
    select from Movies
    left join Reviews
        on Reviews.movie.ID = Movies.ID
    {
        key Movies.ID,
            Movies.title,
            round(coalesce(avg(Reviews.rating), 0), 2) as avgRating   : Decimal(3, 2),
            count(Reviews.ID)                          as reviewCount : Integer
    }
    group by
        Movies.ID,
        Movies.title;

entity MovieOccupancy as
    select from Movies
    left join Screenings
        on Screenings.movie.ID = Movies.ID
    left join ScreeningSeats
        on ScreeningSeats.ID = Screenings.ID
    {
        key Movies.ID,
            Movies.title,
            coalesce(sum(ScreeningSeats.soldTickets), 0) as soldTickets : Integer,
            coalesce(sum(ScreeningSeats.capacity), 0)    as totalSeats  : Integer,
            coalesce(round(100.0 * sum(ScreeningSeats.soldTickets) / nullif(sum(ScreeningSeats.capacity), 0), 2), 0) as occupancy : Decimal(5, 2)
    }
    group by
        Movies.ID,
        Movies.title;

entity MovieLeaderboard as
    select from MovieRatings
    inner join MovieOccupancy
        on MovieOccupancy.ID = MovieRatings.ID
    {
        key MovieRatings.ID,
            MovieRatings.title,
            MovieRatings.avgRating,
            MovieRatings.reviewCount,
            MovieOccupancy.soldTickets,
            MovieOccupancy.totalSeats,
            MovieOccupancy.occupancy,
            rank() over (
                order by MovieRatings.avgRating desc, MovieRatings.reviewCount desc
            ) as rank : Integer
    };