sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "apcinema/movies/model/models"
], (UIComponent, JSONModel, models) => {
    "use strict";

    return UIComponent.extend("apcinema.movies.Component", {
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

            // who is logged in? No Manager until the backend confirms it
            const oUser = new JSONModel({ id: "", isManager: false });
            this.setModel(oUser, "user");
            this.getModel().bindContext("/me()").requestObject().then((oInfo) => oUser.setData(oInfo));

            // enable routing
            this.getRouter().initialize();
        }
    });
});