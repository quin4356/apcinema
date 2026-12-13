sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Messaging",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (Controller, JSONModel, Messaging, MessageBox, MessageToast) => {
    "use strict";

    return Controller.extend("apcinema.movies.controller.NewMovie", {

        onInit() {
            this.getOwnerComponent().getRouter().getRoute("RouteNewMovie")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        // Start with an empty form every time the page opens
        _onRouteMatched() {
            this.getView().setModel(new JSONModel({
                title: "", genre_code: "", language_code: "", duration: "", ageRating_code: "",
                synopsis: "", hall_ID: "", startAt: null
            }), "newMovie");
        },

        onCancel() {
            this.getOwnerComponent().getRouter().navTo("RouteMovieList", {}, true);
        },

        // Deep create: the movie and its first screening in one POST, the backend checks both
        onSave() {
            const oData = this.getView().getModel("newMovie").getData();
            const oPage = this.byId("newMoviePage");
            const oBinding = this.getView().getModel().bindList("/Movies");
            const oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

            if (!oData.title || !oData.genre_code || !oData.language_code || !oData.duration || !oData.ageRating_code) {
                MessageBox.error(oBundle.getText("requiredFields"));
                return;
            }
            Messaging.removeAllMessages();
            oPage.setBusy(true);
            oBinding.attachEventOnce("createCompleted", (oEvent) => {
                oPage.setBusy(false);
                if (oEvent.getParameter("success")) {
                    MessageToast.show(oBundle.getText("movieSaved"));
                    this.getView().getModel().refresh();
                    this.getOwnerComponent().getRouter().navTo("RouteMovieDetail", { movieId: oContext.getProperty("ID") }, true);
                } else {
                    MessageBox.error(Messaging.getMessageModel().getData().map((oMessage) => oMessage.getMessage()).join("\n"));
                    oContext.delete();
                }
            });
            const oContext = oBinding.create({
                title: oData.title,
                genre_code: oData.genre_code,
                language_code: oData.language_code,
                duration: parseInt(oData.duration, 10),
                ageRating_code: oData.ageRating_code,
                synopsis: oData.synopsis,
                screenings: oData.hall_ID && oData.startAt
                    ? [{ hall_ID: oData.hall_ID, startAt: oData.startAt.toISOString() }]
                    : []
            });
            oContext.created().catch(() => { /* rejected movie, removed above */ });
        }
    });
});