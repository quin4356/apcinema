sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (Controller, MessageBox, MessageToast) => {
    "use strict";

    return Controller.extend("apcinema.orders.controller.OrderDetail", {

        onInit() {
            this.getOwnerComponent().getRouter().getRoute("RouteOrderDetail")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched(oEvent) {
            this.getView().bindElement(`/Orders(${oEvent.getParameter("arguments").orderId})`);
        },

        // The backend decides: only a draft order can be paid
        onPay() {
            const oModel = this.getView().getModel();
            oModel.bindContext("OrderService.pay(...)", this.getView().getBindingContext()).invoke().then(() => {
                MessageToast.show(this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("orderPaid"));
                oModel.refresh();
            }, (oError) => {
                MessageBox.error(oError.message);
                oModel.refresh();
            });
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