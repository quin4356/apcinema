sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter"
], (Controller, Filter, FilterOperator, Sorter) => {
    "use strict";

    return Controller.extend("apcinema.movies.controller.MovieList", {

        // Search on title + genre, language and age rating filter, combined with AND
        onFilter() {
            const sQuery = this.byId("searchField").getValue();
            const sGenre = this.byId("genreFilter").getSelectedKey();
            const sLanguage = this.byId("languageFilter").getSelectedKey();
            const sAgeRating = this.byId("ageRatingFilter").getSelectedKey();
            const aFilters = [];

            if (sQuery) {
                aFilters.push(new Filter({ path: "title", operator: FilterOperator.Contains, value1: sQuery, caseSensitive: false }));
            }
            if (sGenre) {
                aFilters.push(new Filter("genre_code", FilterOperator.EQ, sGenre));
            }
            if (sLanguage) {
                aFilters.push(new Filter("language_code", FilterOperator.EQ, sLanguage));
            }
            if (sAgeRating) {
                aFilters.push(new Filter("ageRating_code", FilterOperator.EQ, sAgeRating));
            }
            this.byId("movieTable").getBinding("items").filter(aFilters);
        },

        // Rating: highest first, title and duration: ascending
        onSort() {
            const sKey = this.byId("sortSelect").getSelectedKey();
            this.byId("movieTable").getBinding("items").sort(new Sorter(sKey, sKey === "avgRating"));
        },

        onMoviePress(oEvent) {
            const sId = oEvent.getSource().getBindingContext().getProperty("ID");
            this.getOwnerComponent().getRouter().navTo("RouteMovieDetail", { movieId: sId });
        },

        onNewMovie() {
            this.getOwnerComponent().getRouter().navTo("RouteNewMovie");
        }
    });
});