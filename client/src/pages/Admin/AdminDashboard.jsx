import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Alert, Spinner, Table, Badge, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminData } from '../../store/slices/adminSlice';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [recentBorrows, setRecentBorrows] = useState([]);
  const [popularBooks, setPopularBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        setError('');
        const result = await dispatch(fetchAdminData()).unwrap();
        setStats(result.stats);
        setRecentBorrows(result.recentBorrows);
        setPopularBooks(result.popularBooks);
      } catch (err) {
        setError('Failed to load admin dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    loadAdminData();
  }, [dispatch]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleFixAvailability = async () => {
    if (!window.confirm('This will recalculate available copies for all books. Continue?')) {
      return;
    }

    try {
      const apiURL = process.env.NODE_ENV === 'production' 
        ? '/api/books/fix-availability' 
        : 'http://localhost:5001/api/books/fix-availability';
      const response = await fetch(apiURL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert(result.message);
        // Refresh the dashboard data
        loadAdminData();
      } else {
        alert(result.message || 'Failed to fix availability');
      }
    } catch (err) {
      alert('Error fixing availability: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="page-header">
        <div className="container">
          <h1>Admin Dashboard</h1>
          <p className="mb-0">System overview and statistics</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <h2 className="text-primary mb-3">{stats?.totalUsers || 0}</h2>
              <h5 className="text-muted">Total Users</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <h2 className="text-success mb-3">{stats?.totalBooks || 0}</h2>
              <h5 className="text-muted">Total Books</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <h2 className="text-warning mb-3">{stats?.activeBorrows || 0}</h2>
              <h5 className="text-muted">Active Borrows</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <h2 className="text-danger mb-3">{stats?.overdueBooks || 0}</h2>
              <h5 className="text-muted">Overdue Books</h5>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Admin Actions */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Admin Actions</h5>
        </Card.Header>
        <Card.Body>
          <Button 
            variant="warning" 
            onClick={handleFixAvailability}
            className="me-2"
          >
            Fix Book Availability
          </Button>
          <small className="text-muted">
            This will recalculate available copies for all books based on current borrow records.
          </small>
        </Card.Body>
      </Card>

      <Row>
        {/* Recent Borrows */}
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Recent Borrow Activity</h5>
            </Card.Header>
            <Card.Body>
              {recentBorrows.length > 0 ? (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Book</th>
                        <th>Borrowed Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBorrows.map((borrow) => (
                        <tr key={borrow.id}>
                          <td>
                            <div>{borrow.user.name}</div>
                            <div className="text-muted small">{borrow.user.email}</div>
                          </td>
                          <td>{borrow.book.title}</td>
                          <td>{formatDate(borrow.borrowedAt)}</td>
                          <td>
                            <Badge bg={
                              borrow.status === 'BORROWED' ? 'warning' :
                              borrow.status === 'RETURNED' ? 'success' : 'danger'
                            }>
                              {borrow.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <p className="text-muted text-center mb-0">No recent borrow activity</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Popular Books */}
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Popular Books</h5>
            </Card.Header>
            <Card.Body>
              {popularBooks.length > 0 ? (
                popularBooks.map((item, index) => (
                  <div key={item.book.id} className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <strong>{index + 1}. {item.book.title}</strong>
                      <div className="text-muted small">{item.book.author}</div>
                    </div>
                    <Badge bg="primary">{item._count.bookId} borrows</Badge>
                  </div>
                ))
              ) : (
                <p className="text-muted text-center mb-0">No popular books data</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
