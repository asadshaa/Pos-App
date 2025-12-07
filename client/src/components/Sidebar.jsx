import { Link } from 'react-router-dom';

export default function Sidebar() {
  return (
    <div className="w-64 h-screen bg-white border-r p-4">
      <h2 className="text-xl font-bold mb-4">POS System</h2>

      <nav className="space-y-2">
        <Link
          to="/inventory"
          className="block px-4 py-2 rounded hover:bg-gray-200"
        >
          Inventory
        </Link>

        <Link
          to="/add-product"
          className="block px-4 py-2 rounded hover:bg-gray-200"
        >
          Add Product
        </Link>
      </nav>
    </div>
  );
}
