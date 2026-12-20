sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter"
], (Controller, JSONModel, Filter, FilterOperator, Sorter) => {
    "use strict";

    // Calendar color per genre code
    const GENRE_TYPES = {
        ACTION: "Type01",
        ANIMATION: "Type10",
        COMEDY: "Type03",
        DOCUMENTARY: "Type04",
        DRAMA: "Type05",
        HORROR: "Type06",
        SCIFI: "Type07",
        THRILLER: "Type08"
    };

    return Controller.extend("apcinema.planning.controller.Planning", {

        // The calendar starts at noon on the day of the next screening (today if there is none)
        onInit() {
            const oViewModel = new JSONModel({ startDate: this._noon(new Date()) });
            this.getView().setModel(oViewModel, "view");

            this.getOwnerComponent().getModel()
                .bindList("/Screenings", undefined, [new Sorter("startAt")],
                    [new Filter("startAt", FilterOperator.GT, new Date().toISOString())])
                .requestContexts(0, 1)
                .then(([oNext]) => {
                    if (oNext) {
                        oViewModel.setProperty("/startDate", this._noon(oNext.getProperty("startAt")));
                    }
                });
        },

        _noon(vDate) {
            const oDate = new Date(vDate);
            oDate.setHours(12, 0, 0, 0);
            return oDate;
        },

        // OData returns a DateTime as text, the calendar needs a JavaScript Date
        toDate(sValue) {
            return sValue ? new Date(sValue) : null;
        },

        // Same color in the calendar and in the legend
        toGenreType(sCode) {
            return GENRE_TYPES[sCode] || "None";
        },

        // Click on a screening: show its details in a popover (fragment loaded once)
        onAppointmentSelect(oEvent) {
            const oAppointment = oEvent.getParameter("appointment");
            if (!oAppointment) {
                return; // click on an empty spot
            }
            if (!this._pPopover) {
                this._pPopover = this.loadFragment({
                    name: "apcinema.planning.view.fragment.ScreeningPopover"
                });
            }
            this._pPopover.then((oPopover) => {
                oPopover.bindElement(oAppointment.getBindingContext().getPath());
                oPopover.openBy(oAppointment);
            });
        }
    });
});