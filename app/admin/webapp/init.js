sap.ui.define([
    "sap/m/Shell",
    "sap/ui/core/ComponentContainer"
], (Shell, ComponentContainer) => {
    "use strict";

    // The Shell gives the app the full page height, without custom CSS
    new Shell({
        appWidthLimited: false,
        app: new ComponentContainer({
            name: "apcinema.admin",
            settings: { id: "apcinema.admin" },
            manifest: true,
            async: true,
            height: "100%"
        })
    }).placeAt("content");
});