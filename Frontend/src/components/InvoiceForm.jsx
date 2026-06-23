
import { useState } from "react";
import API, { updateInvoice, deleteInvoice } from "./services/api.services";
import { SquarePen, Trash2, Check } from "lucide-react";


const InvoiceForm = () => {
  const [customerName, setCustomerName] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [items, setItems] = useState([
    {
      itemName: "",
      quantity: 1,
      price: 0,
    },
  ]);

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    setItems(updatedItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        itemName: "",
        quantity: 1,
        price: 0,
      },
    ]);
  };

  const calculateTotal = () => {
    return items.reduce((acc, item) => {
      return acc + item.quantity * item.price;
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const invoiceData = {
      customerName,
      invoiceDate,
      items,
      totalAmount: calculateTotal(),
    };

    try {
      const response = await API.post("/invoices", invoiceData);
      const generatedId = response.data._id || response.data.invoice?._id;
      setInvoiceId(generatedId);
      alert("Invoice Generated and Saved Successfully");
    } catch (error) {
      console.log(error);
      alert("Error Saving Invoice");
    }
  };

  const handleUpdate = async () => {
    if (!invoiceId) {
      alert("Generate/Save the invoice first before updating.");
      return;
    }

    const invoiceData = {
      customerName,
      invoiceDate,
      items,
      totalAmount: calculateTotal(),
    };

    try {
      await updateInvoice(invoiceId, invoiceData);
      alert("Invoice Updated Successfully");
    } catch (error) {
      console.log(error);
      alert("Error Updating Invoice");
    }
  };

  const handleDelete = async () => {
    if (!invoiceId) {
      alert("No invoice to delete.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this invoice?")) {
      return;
    }

    try {
      await deleteInvoice(invoiceId);
      alert("Invoice Deleted Successfully");
      handleReset();
    } catch (error) {
      console.log(error);
      alert("Error Deleting Invoice");
    }
  };

  const handleReset = () => {
    setInvoiceId("");
    setCustomerName("");
    setInvoiceDate("");
    setItems([
      {
        itemName: "",
        quantity: 1,
        price: 0,
      },
    ]);
  };

  const handleDownloadPDF = async () => {
  try {
    if (!invoiceId) {
      alert("Generate invoice first");
      return;
    }

    window.open(
      `http://localhost:5000/api/invoices/pdf/${invoiceId}`,
      "_blank"
    );
  } catch (error) {
    console.log(error);
    alert("Failed to download PDF");
  }
};

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="bg-mist-300 shadow-xl rounded-2xl p-8 w-full max-w-3xl">
        <h1 className="text-3xl font-bold text-center mb-6 text-zinc-800">
          Invoice Generator
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Customer Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="border border-gray-900 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />

            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="border border-gray-900 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-5 gap-2 rounded-xl"
              >
                <input
                  type="text"
                  placeholder="Item Name"
                  value={item.itemName}
                  onChange={(e) =>
                    handleItemChange(index, "itemName", e.target.value)
                  }
                  className="border border-gray-900 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />

                <input
                  type="number"
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "quantity",
                      Number(e.target.value)
                    )
                  }
                  className="border border-gray-900 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />

                <input
                  type="number"
                  placeholder="Price"
                  value={item.price}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "price",
                      Number(e.target.value)
                    )
                  }
                  className="border border-gray-900 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />

                

                <button
                  type="button"
                  onClick={() => {
                    if (items.length > 1) {
                      setItems(items.filter((_, i) => i !== index));
                    } else {
                      alert("At least one item is required");
                    }
                  }}
                  className="border border-red-500 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-400 flex items-center justify-center text-red-500 hover:bg-red-50 hover:text-red-700 transition"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-b border-gray-300 pb-4 mb-4">
            <h2 className="text-2xl font-semibold text-gray-700">
              Total: ₹{calculateTotal()}
            </h2>
            <button
              type="button"
              onClick={addItem}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer"
            >
              Add Item
            </button>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-3 rounded-xl transition cursor-pointer"
            >
              Generate Invoice
            </button>

            {invoiceId && (
              <>
                <button
                  type="button"
                  onClick={handleUpdate}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-medium px-5 py-3 rounded-xl transition cursor-pointer"
                >
                  Update Invoice
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-5 py-3 rounded-xl transition cursor-pointer"
                >
                  Delete Invoice
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-3 rounded-xl transition cursor-pointer"
                >
                  Download PDF
                </button>
              </>
            )}

            {(invoiceId || customerName || invoiceDate || items[0].itemName) && (
              <button
                type="button"
                onClick={handleReset}
                className="bg-gray-500 hover:bg-gray-600 text-white font-medium px-5 py-3 rounded-xl transition cursor-pointer ml-auto"
              >
                Reset / New
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvoiceForm;




