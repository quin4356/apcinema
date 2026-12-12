using { apcinema as db } from '../db/schema';

service OrderService @(path: '/orders', requires: ['Manager', 'Cashier']) {
    entity Orders     as projection on db.Orders;
    entity OrderItems as projection on db.OrderItems;

    @readonly entity Customers   as projection on db.Customers;
    @readonly entity Screenings  as projection on db.Screenings;
    @readonly entity Movies      as projection on db.Movies;
    @readonly entity Halls       as projection on db.Halls;
    @readonly entity TicketTypes as projection on db.TicketTypes;
    @readonly entity Products    as projection on db.Products;
    @readonly entity OrderStatus as projection on db.OrderStatus;
}