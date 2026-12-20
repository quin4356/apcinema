using AdminService as service from '../../srv/admin-service';

annotate service.Genres with @(
    UI.HeaderInfo: { TypeName: 'Genre', TypeNamePlural: 'Genres', Title: { Value: name } },
    UI.LineItem: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' }
    ],
    UI.SelectionPresentationVariant #tab: {
        Text: 'Genres',
        SelectionVariant: { SelectOptions: [] },
        PresentationVariant: { SortOrder: [{ Property: name }], Visualizations: ['@UI.LineItem'] }
    },
    UI.FieldGroup #General: { Data: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' }
    ] },
    UI.Facets: [
        { $Type: 'UI.ReferenceFacet', ID: 'General', Label: 'General', Target: '@UI.FieldGroup#General' }
    ]
);

annotate service.Languages with @(
    UI.HeaderInfo: { TypeName: 'Language', TypeNamePlural: 'Languages', Title: { Value: name } },
    UI.LineItem: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' }
    ],
    UI.SelectionPresentationVariant #tab: {
        Text: 'Languages',
        SelectionVariant: { SelectOptions: [] },
        PresentationVariant: { SortOrder: [{ Property: name }], Visualizations: ['@UI.LineItem'] }
    },
    UI.FieldGroup #General: { Data: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' }
    ] },
    UI.Facets: [
        { $Type: 'UI.ReferenceFacet', ID: 'General', Label: 'General', Target: '@UI.FieldGroup#General' }
    ]
);

annotate service.AgeRatings with @(
    UI.HeaderInfo: { TypeName: 'Age rating', TypeNamePlural: 'Age ratings', Title: { Value: name } },
    UI.LineItem: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' }
    ],
    UI.SelectionPresentationVariant #tab: {
        Text: 'Age ratings',
        SelectionVariant: { SelectOptions: [] },
        PresentationVariant: { SortOrder: [{ Property: name }], Visualizations: ['@UI.LineItem'] }
    },
    UI.FieldGroup #General: { Data: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' }
    ] },
    UI.Facets: [
        { $Type: 'UI.ReferenceFacet', ID: 'General', Label: 'General', Target: '@UI.FieldGroup#General' }
    ]
);

annotate service.TicketTypes with @(
    UI.HeaderInfo: { TypeName: 'Ticket type', TypeNamePlural: 'Ticket types', Title: { Value: name } },
    UI.LineItem: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' },
        { Value: price, Label: 'Price' },
        { Value: currency_code, Label: 'Currency' }
    ],
    UI.SelectionPresentationVariant #tab: {
        Text: 'Ticket types',
        SelectionVariant: { SelectOptions: [] },
        PresentationVariant: { SortOrder: [{ Property: name }], Visualizations: ['@UI.LineItem'] }
    },
    UI.FieldGroup #General: { Data: [
        { Value: code, Label: 'Code' },
        { Value: name, Label: 'Name' },
        { Value: descr, Label: 'Description' },
        { Value: price, Label: 'Price' },
        { Value: currency_code, Label: 'Currency' }
    ] },
    UI.Facets: [
        { $Type: 'UI.ReferenceFacet', ID: 'General', Label: 'General', Target: '@UI.FieldGroup#General' }
    ]
);

// Label in the dialog for a new code
annotate service.Genres with { code @title: 'Code' };
annotate service.Languages with { code @title: 'Code' };
annotate service.AgeRatings with { code @title: 'Code' };
annotate service.TicketTypes with { code @title: 'Code' };