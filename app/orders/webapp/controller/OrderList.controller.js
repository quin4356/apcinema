sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter"
], (Controller, Filter, FilterOperator, Sorter) => {
    "use strict";

    return Controller.extend("apcinema.orders.controller.OrderList", {

        // Every search word must be in the first or last name, combined with the status filter (AND)
        onFilter() {
            const sStatus = this.byId("statusFilter").getSelectedKey();
            const aWords = this.byId("searchField").getValue().split(" ").filter(Boolean);
            const aFilters = aWords.map((sWord) => new Filter({
                filters: ["customer/firstName", "customer/lastName"].map((sPath) =>
                    new Filter({ path: sPath, operator: FilterOperator.Contains, value1: sWord, caseSensitive: false })),
                and: false
            }));

            if (sStatus) {
                aFilters.push(new Filter("status_code", FilterOperator.EQ, sStatus));
            }
            // and: true, otherwise UI5 combines filters on the same path with OR
            this.byId("orderTable").getBinding("items")
                .filter(aFilters.length ? new Filter({ filters: aFilters, and: true }) : []);
        },

        // Newest first by default, each press reverses the order
        onSort() {
            this._bAscending = !this._bAscending;
            this.byId("sortButton").setIcon(this._bAscending ? "sap-icon://sort-ascending" : "sap-icon://sort-descending");
            this.byId("orderTable").getBinding("items").sort(new Sorter("orderDate", !this._bAscending));
        },

        onOrderPress(oEvent) {
            const sId = oEvent.getSource().getBindingContext().getProperty("ID");
            this.getOwnerComponent().getRouter().navTo("RouteOrderDetail", { orderId: sId });
        }
    });
});