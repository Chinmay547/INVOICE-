const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  itemName: String,
  quantity: Number,
  price: Number,
});

const invoiceSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
    },
    invoiceDate: {
      type: String,
      required: true,
    },
    items: [itemSchema],
    totalAmount: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);