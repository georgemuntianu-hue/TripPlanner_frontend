import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();

    // Verificăm dacă utilizatorul este conectat (dacă există un token salvat)
    const token = localStorage.getItem('token') || localStorage.getItem('authToken');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
        sessionStorage.clear();
        navigate('/login');
    };

    return (
        <nav style={styles.navbar}>
            <div style={styles.leftMenu}>
                <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
                <Link to="/places" style={styles.navLink}>Places</Link>
            </div>

            <div style={styles.rightMenu}>
                {token ? (
                    <button onClick={handleLogout} style={styles.logoutBtn}>
                        Deconectare
                    </button>
                ) : (
                    <>
                        <Link to="/login" style={styles.navLink}>Login</Link>
                        <Link to="/register" style={styles.navLink}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

const styles = {
    navbar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        marginBottom: '20px'
    },
    leftMenu: {
        display: 'flex',
        gap: '20px'
    },
    rightMenu: {
        display: 'flex',
        gap: '20px',
        alignItems: 'center'
    },
    navLink: {
        color: '#ffffff',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '1rem',
        transition: 'color 0.2s'
    },
    logoutBtn: {
        background: 'none',
        border: 'none',
        color: '#ff5252',
        fontWeight: '700',
        fontSize: '1rem',
        cursor: 'pointer',
        padding: '0'
    }
};