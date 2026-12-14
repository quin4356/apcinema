sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Messaging",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (Controller, Filter, FilterOperator, Sorter, JSONModel, Messaging, MessageBox, MessageToast) => {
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
        },

        // The choices stay in the JSON model "newOrder" until the order is placed
        async onNewOrder() {
            const oModel = this.getView().getModel();
            const [aTicketTypes, aProducts] = await Promise.all(["/TicketTypes", "/Products"].map(async (sPath) =>
                (await oModel.bindList(sPath).requestContexts()).map((oContext) => oContext.getObject())));
            const toItem = (oRow, sGroup, oKey) => ({
                ...oKey, group: this._text(sGroup), name: oRow.name, price: Number(oRow.price),
                currency: oRow.currency_code, quantity: 0, subtotal: 0
            });

            this.getView().setModel(new JSONModel({
                customerId: "", customerName: "",
                movieId: "", movieTitle: "",
                screeningId: "", hallName: "", startAt: null, freeSeats: 0,
                items: [
                    ...aTicketTypes.map((oRow) => toItem(oRow, "tickets", { ticketType_code: oRow.code })),
                    ...aProducts.map((oRow) => toItem(oRow, "snacks", { product_ID: oRow.ID }))
                ],
                selectedItems: [], total: 0
            }), "newOrder");

            const oDialog = await this.loadFragment({ name: "apcinema.orders.view.fragment.NewOrderWizard" });
            oDialog.open();
        },

        onCustomerChange(oEvent) {
            this._setNewOrder({ customerName: oEvent.getSource().getValue() });
        },

        // Another movie: show its upcoming screenings and forget the chosen screening
        onMovieChange(oEvent) {
            const oTable = this.byId("newOrderScreenings");
            oTable.removeSelections(true);
            oTable.getBinding("items").filter([
                new Filter("movie_ID", FilterOperator.EQ, oEvent.getSource().getSelectedKey()),
                new Filter("startAt", FilterOperator.GT, new Date().toISOString())
            ]);
            this._setNewOrder({ movieTitle: oEvent.getSource().getValue(), screeningId: "" });
        },

        onScreeningSelect(oEvent) {
            const oScreening = oEvent.getParameter("listItem").getBindingContext().getObject();
            this._setNewOrder({
                screeningId: oScreening.ID,
                hallName: oScreening.hall.name,
                startAt: new Date(oScreening.startAt),
                freeSeats: oScreening.seats.freeSeats
            });
        },

        onQuantityChange() {
            const aItems = this.getView().getModel("newOrder").getProperty("/items");
            aItems.forEach((oItem) => { oItem.subtotal = oItem.quantity * oItem.price; });
            const aSelected = aItems.filter((oItem) => oItem.quantity > 0);
            this._setNewOrder({
                selectedItems: aSelected,
                total: aSelected.reduce((fTotal, oItem) => fTotal + oItem.subtotal, 0)
            });
        },

        // Deep create: the order and all its items in one POST, the backend checks seats and computes prices
        onPlaceOrder() {
            const oData = this.getView().getModel("newOrder").getData();
            const oDialog = this.byId("newOrderDialog");
            const oBinding = this.byId("orderTable").getBinding("items");

            Messaging.removeAllMessages();
            oDialog.setBusy(true);
            oBinding.attachEventOnce("createCompleted", (oEvent) => {
                oDialog.setBusy(false);
                if (oEvent.getParameter("success")) {
                    MessageToast.show(this._text("orderCreated"));
                    oDialog.close();
                    this.getOwnerComponent().getRouter().navTo("RouteOrderDetail", { orderId: oContext.getProperty("ID") });
                } else {
                    MessageBox.error(Messaging.getMessageModel().getData().map((oMessage) => oMessage.getMessage()).join("\n"));
                    oContext.delete();
                }
            });
            const oContext = oBinding.create({
                customer_ID: oData.customerId,
                screening_ID: oData.screeningId,
                items: oData.selectedItems.map(({ ticketType_code, product_ID, quantity }) =>
                    ticketType_code ? { ticketType_code, quantity } : { product_ID, quantity })
            });
            oContext.created().catch(() => { /* rejected order, removed above */ });
        },

        onCancelNewOrder() {
            this.byId("newOrderDialog").close();
        },

        // A new dialog for every order, so the wizard always starts at step 1
        onNewOrderClosed() {
            this.byId("newOrderDialog").destroy();
        },

        _setNewOrder(oChanges) {
            const oModel = this.getView().getModel("newOrder");
            oModel.setData({ ...oModel.getData(), ...oChanges });
        },

        _text(sKey) {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(sKey);
        }
    });
});