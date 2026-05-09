import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Card, 
  Button, 
  Spinner, 
  Alert, 
  Badge,
  Row,
  Col
} from 'react-bootstrap';
import { fetchBookById, borrowBook } from '../store/slices/booksSlice';

const BookDetail = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { currentBook: book, loading, error } = useSelector((state) => state.books);
  const [borrowing, setBorrowing] = useState(false);

  useEffect(() => {
    if (bookId) {
      dispatch(fetchBookById(bookId));
    }
  }, [bookId, dispatch]);

  const handleBorrow = async () => {
    if (!user) {
      alert('Please login to borrow books');
      navigate('/login');
      return;
    }

    try {
      setBorrowing(true);
      const result = await dispatch(borrowBook(bookId)).unwrap();
      alert('Book borrowed successfully!');
    } catch (err) {
      alert(err || 'Failed to borrow book');
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <Alert variant="danger">{error}</Alert>
        <Button variant="primary" onClick={() => navigate('/books')}>
          Back to Books
        </Button>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="container mt-5 text-center">
        <Alert variant="warning">Book not found</Alert>
        <Button variant="primary" onClick={() => navigate('/books')}>
          Back to Books
        </Button>
      </div>
    );
  }

  const getAvailabilityBadge = () => {
    if (book.availableCopies === 0) {
      return <Badge bg="danger">Not Available</Badge>;
    } else if (book.availableCopies < book.totalCopies) {
      return <Badge bg="warning">Limited ({book.availableCopies} left)</Badge>;
    } else {
      return <Badge bg="success">Available</Badge>;
    }
  };

  return (
    <div className="container mt-4">
      <div className="page-header">
        <div className="container">
          <Button variant="outline-secondary" onClick={() => navigate('/books')}>
            ← Back to Books
          </Button>
        </div>
      </div>

      <Row className="mt-4">
        <Col md={8}>
          <Card>
            <Card.Header>
              <h3 className="mb-0">{book.title}</h3>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <p className="mb-2">
                    <strong>Author:</strong> {book.author}
                  </p>
                  <p className="mb-2">
                    <strong>ISBN:</strong> {book.isbn || 'N/A'}
                  </p>
                  <p className="mb-2">
                    <strong>Genre:</strong> {book.genre || 'N/A'}
                  </p>
                </Col>
                <Col md={6}>
                  <p className="mb-2">
                    <strong>Available Copies:</strong> {book.availableCopies} / {book.totalCopies}
                  </p>
                  <p className="mb-2">
                    <strong>Status:</strong> {getAvailabilityBadge()}
                  </p>
                </Col>
              </Row>
              <hr />
              <p className="mb-3">
                <strong>Description:</strong>
              </p>
              <p className="text-muted">
                {book.description || 'No description available.'}
              </p>
              {book.availableCopies > 0 && (
                <Button 
                  variant="primary" 
                  onClick={handleBorrow}
                  disabled={borrowing}
                >
                  {borrowing ? 'Borrowing...' : 'Borrow This Book'}
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Book Information</h5>
            </Card.Header>
            <Card.Body>
              <p className="mb-2">
                <strong>Published Year:</strong> {book.publishedYear || 'N/A'}
              </p>
              <p className="mb-2">
                <strong>Publisher:</strong> {book.publisher || 'N/A'}
              </p>
              <p className="mb-2">
                <strong>Language:</strong> {book.language || 'N/A'}
              </p>
              <p className="mb-2">
                <strong>Pages:</strong> {book.pages || 'N/A'}
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default BookDetail;
