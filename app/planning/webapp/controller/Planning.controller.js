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