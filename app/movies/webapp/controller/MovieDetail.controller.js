sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/core/Messaging",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (Controller, History, Messaging, MessageBox, MessageToast) => {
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
        },

        // Load the dialog once, then open it with empty fields
        async onOpenReviewDialog() {
            this._pReviewDialog ??= this.loadFragment({ name: "apcinema.movies.view.fragment.ReviewDialog" });
            const oDialog = await this._pReviewDialog;
            this.byId("reviewCustomer").setSelectedKey("");
            this.byId("reviewRating").setValue(0);
            this.byId("reviewComment").setValue("");
            oDialog.open();
        },

        onCloseReviewDialog() {
            this.byId("reviewDialog").close();
        },

        // The backend checks the review, the dialog stays open when it is rejected
        onSaveReview() {
            const oDialog = this.byId("reviewDialog");
            const oBinding = this.byId("reviewTable").getBinding("items");

            Messaging.removeAllMessages();
            oDialog.setBusy(true);
            oBinding.attachEventOnce("createCompleted", (oEvent) => {
                oDialog.setBusy(false);
                if (oEvent.getParameter("success")) {
                    oDialog.close();
                    MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("reviewSaved"));
                    // New average rating, here and in the list
                    this.getView().getModel().refresh();
                } else {
                    MessageBox.error(Messaging.getMessageModel().getData().map((oMessage) => oMessage.getMessage()).join("\n"));
                    oContext.delete();
                }
            });
            const oContext = oBinding.create({
                customer_ID: this.byId("reviewCustomer").getSelectedKey() || null,
                rating: this.byId("reviewRating").getValue(),
                comment: this.byId("reviewComment").getValue()
            });
            oContext.created().catch(() => { /* rejected review, removed above */ });
        }
    });
});