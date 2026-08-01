import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ customerName: '', foodItem: '', quantity: '1' });
  const [message, setMessage] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [menuResponse, ordersResponse] = await Promise.all([
        axios.get('/api/food-items'),
        axios.get('/api/orders')
      ]);
      setMenuItems(menuResponse.data);
      setOrders(ordersResponse.data);
    } catch (error) {
      console.error(error);
      setMessage('Unable to load data from the server.');
    }
  };

  const addToCart = (event) => {
    event.preventDefault();

    if (!form.customerName || !form.foodItem) {
      setMessage('Please enter your name and choose a food item.');
      return;
    }

    const selectedItem = menuItems.find((item) => item.name === form.foodItem);
    if (!selectedItem) {
      setMessage('Please choose a valid food item.');
      return;
    }

    const quantity = Number(form.quantity);
    const itemTotal = Number((selectedItem.price * quantity).toFixed(2));

    setCart((prev) => {
      const existingItem = prev.find((item) => item.foodItem === form.foodItem);
      if (existingItem) {
        return prev.map((item) =>
          item.foodItem === form.foodItem
            ? { ...item, quantity: item.quantity + quantity, totalAmount: Number((item.totalAmount + itemTotal).toFixed(2)) }
            : item
        );
      }

      return [...prev, { foodItem: form.foodItem, quantity, unitPrice: selectedItem.price, totalAmount: itemTotal }];
    });

    setMessage(`${form.foodItem} added to your cart.`);
    setForm((prev) => ({ ...prev, foodItem: '', quantity: '1' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.customerName) {
      setMessage('Please enter your name before placing the order.');
      return;
    }

    if (cart.length === 0) {
      setMessage('Your cart is empty. Add items before placing the order.');
      return;
    }

    setIsPlacingOrder(true);

    try {
      const createdOrders = [];
      for (const item of cart) {
        const response = await axios.post('/api/orders', {
          customerName: form.customerName,
          foodItem: item.foodItem,
          quantity: item.quantity
        });
        createdOrders.push(response.data);
      }

      setOrders((prev) => [...createdOrders, ...prev]);
      setCart([]);
      setMessage(`Order placed successfully for ${createdOrders.length} item${createdOrders.length > 1 ? 's' : ''}.`);
      setForm({ customerName: form.customerName, foodItem: '', quantity: '1' });
    } catch (error) {
      setMessage(error.response?.data?.error || 'Could not place order.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.totalAmount), 0);
  const totalAmount = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);

  return (
    <div className="app-shell">
      <h1>Food Ordering System</h1>
      <p>Choose your meal, enter your name, and place an order.</p>

      <form onSubmit={handleSubmit} className="order-form">
        <label>
          Customer Name
          <input
            value={form.customerName}
            onChange={(event) => setForm({ ...form, customerName: event.target.value })}
            placeholder="Enter name"
            required
          />
        </label>

        <label>
          Food Item
          <select
            value={form.foodItem}
            onChange={(event) => setForm({ ...form, foodItem: event.target.value })}
            required
          >
            <option value="">Select food</option>
            {menuItems.map((item) => (
              <option key={item.id} value={item.name}>{item.name} - ₹{item.price.toFixed(2)}</option>
            ))}
          </select>
        </label>

        <label>
          Quantity
          <input
            type="number"
            min="1"
            value={form.quantity}
            onChange={(event) => setForm({ ...form, quantity: event.target.value })}
            required
          />
        </label>

        <div className="button-row">
          <button type="button" className="secondary-btn" onClick={addToCart}>
            Add to Cart
          </button>
          <button type="submit" disabled={isPlacingOrder}>
            {isPlacingOrder ? 'Placing...' : 'Place Order'}
          </button>
        </div>
      </form>

      {message ? <p className="status-message">{message}</p> : null}

      <section className="summary-card">
        <div className="summary-header">
          <h2>Cart Summary</h2>
          <span className="pill">Subtotal ₹{cartSubtotal.toFixed(2)}</span>
        </div>

        {cart.length === 0 ? (
          <p className="empty-state">Your selected items will appear here before checkout.</p>
        ) : (
          <ul className="cart-list">
            {cart.map((item, index) => (
              <li key={`${item.foodItem}-${index}`}>
                <div>
                  <strong>{item.foodItem}</strong>
                  <p>{item.quantity} × ₹{item.unitPrice.toFixed(2)}</p>
                </div>
                <strong>₹{item.totalAmount.toFixed(2)}</strong>
              </li>
            ))}
          </ul>
        )}

        <div className="history-section">
          <h3>Order History</h3>
          <p className="history-total">Total Amount: <strong>₹{totalAmount.toFixed(2)}</strong></p>
          <ul>
            {orders.map((order) => (
              <li key={order.id}>
                <span>{order.customerName} ordered {order.quantity}x {order.foodItem}</span>
                <strong>₹{Number(order.totalAmount).toFixed(2)}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default App;
