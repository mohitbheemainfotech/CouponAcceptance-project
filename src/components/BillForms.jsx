export default function BillForm({ items, setItems, subtotal, onNext }) {
  const fmt = (n) => Number(n).toLocaleString('en-IN');

  const updateItem = (i, field, val) => {
    const updated = [...items];
    updated[i][field] = field === 'name' ? val : parseFloat(val) || 0;

    if (field === 'price' || field === 'quantity') {
      updated[i].total = updated[i].price * updated[i].quantity;
    }

    setItems(updated);
  };

  const addItem = () =>
    setItems([...items, { name: '', quantity: 1, price: 0, total: 0 }]);

  const removeItem = (i) =>
    setItems(items.filter((_, idx) => idx !== i));

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Card */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">🛒 Shopping Bill</h2>

        {/* Header */}
        <div className="grid grid-cols-5 gap-2 mb-3 text-sm font-semibold text-gray-500">
          <span className="col-span-2">Item Name</span>
          <span>Qty</span>
          <span>Price (₹)</span>
          <span>Total</span>
        </div>

        {/* Items */}
        {items.map((item, i) => (
          <div
            key={i}
            className="grid grid-cols-6 gap-2 mb-3 items-center"
          >
            <input
              className="col-span-2 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Item name"
              value={item.name}
              onChange={(e) => updateItem(i, 'name', e.target.value)}
            />

            <input
              className="border rounded-lg px-2 py-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => updateItem(i, 'quantity', e.target.value)}
            />

            <input
              className="border rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              type="number"
              min="0"
              value={item.price}
              onChange={(e) => updateItem(i, 'price', e.target.value)}
            />

            <span className="text-right font-semibold">
              ₹{fmt(item.total)}
            </span>

            <button
              onClick={() => removeItem(i)}
              className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded-lg"
            >
              ✕
            </button>
          </div>
        ))}

        <button
          onClick={addItem}
          className="mt-4 text-blue-600 border border-blue-500 px-4 py-2 rounded-lg hover:bg-blue-50"
        >
          + Add Item
        </button>
      </div>

      {/* Summary */}
      <div className="bg-white p-6 rounded-2xl shadow-md grid grid-cols-2 gap-4">
        <div className="bg-gray-50 p-4 rounded-xl text-center">
          <p className="text-gray-500 text-sm">Total Items</p>
          <h3 className="text-xl font-bold">{items.length}</h3>
        </div>

        <div className="bg-gray-50 p-4 rounded-xl text-center">
          <p className="text-gray-500 text-sm">Subtotal</p>
          <h3 className="text-xl font-bold text-blue-600">
            ₹{fmt(subtotal)}
          </h3>
        </div>
      </div>

      {/* Next Button */}
      <button
        onClick={onNext}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
      >
        Next: Enter Customer Details →
      </button>
    </div>
  );
}