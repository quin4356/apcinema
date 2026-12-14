sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "apcinema/orders/model/models"
], (UIComponent, JSONModel, models) => {
    "use strict";

    const LAYOUTS = {
        RouteOrderList: "OneColumn",
        RouteOrderDetail: "TwoColumnsMidExpanded"
    };


    return UIComponent.extend("apcinema.orders.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // the route decides how many columns are visible
            const appView = new JSONModel({ layout: "OneColumn" });
            this.setModel(appView, "appView");
            this.getRouter().attachBeforeRouteMatched((event) => {
                appView.setProperty("/layout", LAYOUTS[event.getParameter("name")]);
            });

            // enable routing
            this.getRouter().initialize();
        }
    });
});