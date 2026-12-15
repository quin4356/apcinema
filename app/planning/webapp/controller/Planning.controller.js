sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], (Controller, JSONModel) => {
    "use strict";

    return Controller.extend("apcinema.planning.controller.Planning", {

        // The calendar starts today; use the arrows to go to other days
        onInit() {
            this.getView().setModel(new JSONModel({ startDate: new Date() }), "view");
        },

        // OData returns a DateTime as text, the calendar needs a JavaScript Date
        toDate(sValue) {
            return sValue ? new Date(sValue) : null;
        }
    });
});