sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("apcinema.orders.controller.OrderDetail", {

        onInit() {
            this.getOwnerComponent().getRouter().getRoute("RouteOrderDetail")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched(oEvent) {
            this.getView().bindElement(`/Orders(${oEvent.getParameter("arguments").orderId})`);
        },

        onToggleFullScreen() {
            const oAppView = this.getOwnerComponent().getModel("appView");
            const bFull = oAppView.getProperty("/layout") === "MidColumnFullScreen";
            oAppView.setProperty("/layout", bFull ? "TwoColumnsMidExpanded" : "MidColumnFullScreen");
        },

        onClose() {
            this.getOwnerComponent().getRouter().navTo("RouteOrderList");
        }
    });
});