sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History"
], (Controller, History) => {
    "use strict";

    return Controller.extend("apcinema.movies.controller.MovieDetail", {

        onInit() {
            this.getOwnerComponent().getRouter().getRoute("RouteMovieDetail")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        // Bind the whole page to the movie from the URL
        _onRouteMatched(oEvent) {
            const sMovieId = oEvent.getParameter("arguments").movieId;
            this.getView().bindElement({
                path: `/Movies(${sMovieId})`,
                parameters: { $expand: "genre,language,ageRating" }
            });
        },

        // Back in the browser history, or to the list when there is no history
        onNavBack() {
            if (History.getInstance().getPreviousHash() !== undefined) {
                window.history.go(-1);
            } else {
                this.getOwnerComponent().getRouter().navTo("RouteMovieList", {}, true);
            }
        }
    });
});