import { Link, NavLink } from "react-router-dom";
import styles from "./Navbar.module.scss";
import { logout } from "../../api/auth.api";
import { useAuth } from "../../state/auth.store";

export default function Navbar() {
  const { user, setUser } = useAuth();

  function doLogout() {
    logout();
    setUser(null);
  }

  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          Pulse
        </Link>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? styles.active : styles.link
            }
          >
            Timeline
          </NavLink>

          <NavLink
            to="/new"
            className={({ isActive }) =>
              isActive ? styles.active : styles.link
            }
          >
            New
          </NavLink>

          {user ? (
            <>
              <NavLink
                to={`/u/${user.username}`}
                className={({ isActive }) =>
                  isActive ? styles.active : styles.link
                }
              >
                Profile
              </NavLink>

              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  isActive ? styles.active : styles.link
                }
              >
                Settings
              </NavLink>

              <button className={styles.smallBtn} onClick={doLogout}>
                Logout @{user.username}
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                isActive ? styles.active : styles.link
              }
            >
              Login
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
