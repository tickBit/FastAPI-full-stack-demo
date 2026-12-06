import { Link, NavLink } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import '../index.css';



const Header = () => {

    const { isLoggedIn, logout, is_admin } = useAuth();
        
    return (
        <header className="header">
          <div className="header-inner">
            <h1>Picture show app</h1>
            <nav className="container-nav" aria-label="Main navigation">
                <div className="navigation">
                    <NavLink to="/" end>Home</NavLink>
                    {isLoggedIn === false ? <>
                     <NavLink to="/login">Login</NavLink>
                     <NavLink to="/register">Register</NavLink>
                     </>
                     :
                     <>
                     <Link onClick={() => logout()}>Logout</Link>
                    </>
                    }
                </div>
                <div className="navigation-admin">
                    <NavLink to="/upload">Upload (admin)</NavLink>
                </div>
                {isLoggedIn === true && is_admin === "True" ? <p className="admin-greeting">Hello, admin.</p> : null}
            </nav>
          </div>
        </header>
        
    )
}

export default Header;
