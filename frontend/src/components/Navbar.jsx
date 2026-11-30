
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar({ cartCount }) {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition ${
      isActive
        ? "text-brand"
        : "text-slate-600 hover:text-brand"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        <Link
          to="/"
          className="text-xl font-extrabold tracking-tight text-brand sm:text-2xl"
        >
          ShopGenius <span className="text-slate-900">AI</span>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-6">

          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/products" className={linkClass}>
            Products
          </NavLink>
          <NavLink to="/wishlist">
  Wishlist ❤️
</NavLink>
          <NavLink to="/cart" className={linkClass}>
            Cart ({cartCount})
          </NavLink>

          {user ? (
            <>
              <span className="hidden text-sm font-medium text-slate-600 md:inline">
                Hi, {user.name}
              </span>

              <button
                onClick={logout}
                className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>

              <Link
                to="/register"
                className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark sm:px-4"
              >
                Register
              </Link>
            </>
          )}

        </nav>
      </div>
    </header>
  );
}

export default Navbar;
