import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const CustomNavbar = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

  const onLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg" className="shadow">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          📚 Library Management
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          {isAuthenticated ? (
            <Nav className="ms-auto">
              <Nav.Link
                as={Link}
                to="/dashboard"
                className={isActive('/dashboard') ? 'active' : ''}
              >
                Dashboard
              </Nav.Link>
              <Nav.Link
                as={Link}
                to="/books"
                className={isActive('/books') ? 'active' : ''}
              >
                Books
              </Nav.Link>
              <Nav.Link
                as={Link}
                to="/my-borrows"
                className={isActive('/my-borrows') ? 'active' : ''}
              >
                My Borrows
              </Nav.Link>
              
              {user?.role === 'ADMIN' && (
                <NavDropdown title="Admin" id="admin-dropdown">
                  <NavDropdown.Item
                    as={Link}
                    to="/admin/users"
                    className={isActive('/admin/users') ? 'active' : ''}
                  >
                    Manage Users
                  </NavDropdown.Item>
                  <NavDropdown.Item
                    as={Link}
                    to="/admin/dashboard"
                    className={isActive('/admin/dashboard') ? 'active' : ''}
                  >
                    Admin Dashboard
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item
                    as={Link}
                    to="/admin/borrows"
                    className={isActive('/admin/borrows') ? 'active' : ''}
                  >
                    All Borrows
                  </NavDropdown.Item>
                </NavDropdown>
              )}

              <NavDropdown title={user?.name} id="user-dropdown" align="end">
                <NavDropdown.Header>
                  <div className="text-muted small">{user?.email}</div>
                  <div className="badge bg-secondary mt-1">{user?.role}</div>
                </NavDropdown.Header>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={onLogout}>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link
                as={Link}
                to="/login"
                className={isActive('/login') ? 'active' : ''}
              >
                Login
              </Nav.Link>
              <Nav.Link
                as={Link}
                to="/register"
                className={isActive('/register') ? 'active' : ''}
              >
                Register
              </Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default CustomNavbar;
