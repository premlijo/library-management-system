import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Alert, Spinner, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentBorrows } from '../store/slices/borrowsSlice';
import { fetchBooks } from '../store/slices/booksSlice';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { currentBorrows, loading: borrowsLoading } = useSelector((state) => state.borrows);
  const { books, loading: booksLoading } = useSelector((state) => state.books);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [recentBooks, setRecentBooks] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Update stats when Redux state changes
  useEffect(() => {
    setStats({
      currentBorrows: currentBorrows.length,
      availableBooks: books.length
    });
  }, [currentBorrows, books]);

  const fetchDashboardData = async () => {
    try {
      setError('');
      
      // Fetch user's current borrows and available books only
      await Promise.all([
        dispatch(fetchCurrentBorrows()),
        dispatch(fetchBooks({ limit: 100, availableOnly: true }))
      ]);
      
    } catch (err) {
      setError('Failed to load dashboard data');
    }
  };

  if (borrowsLoading || booksLoading) {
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
          <h1>Welcome back, {user?.name}!</h1>
          <p className="mb-0">Here's your library dashboard</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <h2 className="text-primary mb-3">{stats?.currentBorrows || 0}</h2>
              <h5 className="text-muted">Current Borrows</h5>
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => navigate('/my-borrows')}
              >
                View Details
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <h2 className="text-success mb-3">{stats?.availableBooks || 0}</h2>
              <h5 className="text-muted">Available Books</h5>
              <Button 
                variant="outline-success" 
                size="sm"
                onClick={() => navigate('/books?availableOnly=true')}
              >
                Browse Books
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Available Books */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">Recently Available Books</h5>
        </Card.Header>
        <Card.Body>
          {books.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Available Copies</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {books.slice(0, 5).map((book) => (
                    <tr key={book.id}>
                      <td>
                        <strong>{book.title}</strong>
                        {book.isbn && (
                          <div className="text-muted small">ISBN: {book.isbn}</div>
                        )}
                      </td>
                      <td>{book.author}</td>
                      <td>
                        <span className="badge bg-success">
                          {book.availableCopies} / {book.totalCopies}
                        </span>
                      </td>
                      <td>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate(`/books/${book.id}`)}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted text-center mb-0">
              No books currently available
            </p>
          )}
          
          <div className="text-center mt-3">
            <Button variant="primary" onClick={() => navigate('/books')}>
              View All Books
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;
